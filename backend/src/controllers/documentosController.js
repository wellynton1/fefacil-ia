import express from 'express';
import supabase from '../config/supabase.js';
import { generarFacturaXML, generarBoletaXML, generarNotaCreditoXML, validarDatosDocumento, calcularTotales } from '../services/generadorXML.js';
import { firmarXML } from '../services/firmaDigital.js';
import { crearZIP, generarNombreArchivo } from '../utils/fileUtils.js';
import { enviarASunat } from '../services/sunatService.js';
import { procesarCDR } from '../services/cdrService.js';
import { generarAsientoContable } from '../contabilidad/contabilidadService.js';
import { analizarDocumento } from '../ai/assistantService.js';
import logger from '../utils/logger.js';
import path from 'path';
import fs from 'fs/promises';

const router = express.Router();

/**
 * POST /api/documentos - Crear y enviar documento a SUNAT
 */
router.post('/', async (req, res) => {
  try {
    const {
      tipo_documento,
      serie,
      correlativo,
      fecha_emision,
      hora_emision,
      tipo_moneda,
      emisor,
      cliente,
      items,
      documento_referencia,
      motivo_nota,
      codigo_motivo
    } = req.body;

    // Calcular totales automáticamente
    const totales = calcularTotales(items);

    const datosDocumento = {
      tipo_documento,
      serie,
      correlativo,
      fechaEmision: fecha_emision,
      horaEmision: hora_emision,
      tipoMoneda: tipo_moneda || 'PEN',
      emisor,
      cliente,
      items,
      totales,
      documentoReferencia: documento_referencia,
      motivoNota: motivo_nota,
      codigoMotivo: codigo_motivo
    };

    // Validar datos
    const validacion = validarDatosDocumento(datosDocumento);
    if (!validacion.valido) {
      return res.status(400).json({
        success: false,
        errores: validacion.errores
      });
    }

    // Análisis previo con IA (opcional)
    const analisisIA = await analizarDocumento({
      tipo_documento,
      serie,
      correlativo,
      cliente_razon_social: cliente.razonSocial,
      cliente_tipo_doc: cliente.tipoDocumento,
      cliente_numero_doc: cliente.numeroDocumento,
      importe_total: totales.importeTotal,
      suma_igv: totales.totalIgv,
      moneda: tipo_moneda || 'PEN'
    });

    logger.info(`Análisis IA: ${analisisIA.disponible ? 'Completado' : 'No disponible'}`);

    // Generar XML según tipo de documento
    let xmlContent;
    if (tipo_documento === '01') {
      xmlContent = generarFacturaXML(datosDocumento);
    } else if (tipo_documento === '03') {
      xmlContent = generarBoletaXML(datosDocumento);
    } else if (tipo_documento === '07') {
      xmlContent = generarNotaCreditoXML(datosDocumento);
    } else {
      return res.status(400).json({
        success: false,
        error: 'Tipo de documento no soportado'
      });
    }

    // Guardar XML
    const nombreArchivo = generarNombreArchivo(emisor.ruc, tipo_documento, serie, correlativo);
    const xmlPath = path.join(process.cwd(), 'output', 'xml', `${nombreArchivo}.xml`);
    await fs.writeFile(xmlPath, xmlContent, 'utf-8');

    // Firmar XML
    const certPath = process.env.SUNAT_CERT_PATH;
    const keyPath = process.env.SUNAT_CERT_KEY_PATH;
    
    let xmlFirmado;
    try {
      xmlFirmado = await firmarXML(xmlContent, certPath, keyPath);
      const xmlFirmadoPath = path.join(process.cwd(), 'output', 'xml', `${nombreArchivo}_firmado.xml`);
      await fs.writeFile(xmlFirmadoPath, xmlFirmado, 'utf-8');
    } catch (errorFirma) {
      logger.warn(`No se pudo firmar el XML: ${errorFirma.message}. Continuando con XML sin firmar.`);
      xmlFirmado = xmlContent;
    }

    // Crear ZIP
    const zipPath = path.join(process.cwd(), 'output', 'zip', `${nombreArchivo}.zip`);
    await crearZIP(path.join(process.cwd(), 'output', 'xml', `${nombreArchivo}_firmado.xml`), zipPath);

    // Enviar a SUNAT
    const ambiente = process.env.SUNAT_AMBIENTE || 'beta';
    const rucEmisor = process.env.SUNAT_RUC;
    const usuarioSOL = process.env.SUNAT_USUARIO_SOL;
    const claveSOL = process.env.SUNAT_CLAVE_SOL;

    const resultadoSunat = await enviarASunat(zipPath, rucEmisor, usuarioSOL, claveSOL, ambiente);

    // Guardar documento en base de datos
    const { data: documentoCreado, error: dbError } = await supabase
      .from('documentos')
      .insert({
        empresa_id: req.body.empresa_id,
        tipo_documento,
        serie,
        correlativo,
        fecha_emision,
        hora_emision,
        cliente_tipo_doc: cliente.tipoDocumento,
        cliente_numero_doc: cliente.numeroDocumento,
        cliente_razon_social: cliente.razonSocial,
        moneda: tipo_moneda || 'PEN',
        suma_tributos: totales.totalIgv,
        suma_igv: totales.totalIgv,
        importe_total: totales.importeTotal,
        estado: resultadoSunat.success ? 'enviado' : 'error',
        xml_path: xmlPath,
        xml_content: xmlFirmado,
        codigo_respuesta: resultadoSunat.codigoRespuesta,
        descripcion_respuesta: resultadoSunat.descripcionRespuesta
      })
      .select()
      .single();

    if (dbError) {
      logger.error(`Error al guardar documento: ${dbError.message}`);
    }

    // Guardar detalles de items
    if (documentoCreado && items.length > 0) {
      const detalles = items.map((item, index) => ({
        documento_id: documentoCreado.id,
        item_numero: index + 1,
        codigo_producto: item.codigo,
        descripcion: item.descripcion,
        unidad_medida: item.unidadMedida || 'NIU',
        cantidad: item.cantidad,
        valor_unitario: item.valorUnitario,
        precio_unitario: item.precioUnitario,
        tipo_afectacion: item.tipoAfectacion || '10',
        total_igv: item.igv,
        total_item: item.cantidad * item.precioUnitario
      }));

      await supabase.from('detalle_documentos').insert(detalles);
    }

    // Procesar CDR si fue exitoso
    if (resultadoSunat.success && resultadoSunat.cdrBase64) {
      try {
        const cdrResult = await procesarCDR(resultadoSunat.cdrBase64, documentoCreado.id, req.body.empresa_id);
        logger.info(`CDR procesado: ${cdrResult.success}`);

        // Generar asientos contables si fue aceptado
        if (cdrResult.success) {
          await generarAsientoContable(documentoCreado.id, req.body.empresa_id);
        }
      } catch (cdrError) {
        logger.error(`Error al procesar CDR: ${cdrError.message}`);
      }
    }

    res.json({
      success: resultadoSunat.success,
      documento: documentoCreado,
      sunat: resultadoSunat,
      analisisIA: analisisIA.disponible ? analisisIA.analisis : null
    });

  } catch (error) {
    logger.error(`Error en POST /documentos: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/documentos - Listar documentos
 */
router.get('/', async (req, res) => {
  try {
    const { empresa_id, tipo_documento, estado, fecha_inicio, fecha_fin } = req.query;

    let query = supabase.from('documentos').select('*');

    if (empresa_id) query = query.eq('empresa_id', empresa_id);
    if (tipo_documento) query = query.eq('tipo_documento', tipo_documento);
    if (estado) query = query.eq('estado', estado);
    if (fecha_inicio) query = query.gte('fecha_emision', fecha_inicio);
    if (fecha_fin) query = query.lte('fecha_emision', fecha_fin);

    query = query.order('fecha_emision', { ascending: false });

    const { data, error } = await query;

    if (error) throw error;

    res.json({
      success: true,
      documentos: data
    });

  } catch (error) {
    logger.error(`Error en GET /documentos: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/documentos/:id - Obtener documento por ID
 */
router.get('/:id', async (req, res) => {
  try {
    const { data: documento, error } = await supabase
      .from('documentos')
      .select('*, detalle_documentos(*), cdrs(*)')
      .eq('id', req.params.id)
      .single();

    if (error) throw error;

    res.json({
      success: true,
      documento
    });

  } catch (error) {
    logger.error(`Error en GET /documentos/:id: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
