import { decodificarBase64, extraerZIP } from '../utils/fileUtils.js';
import { parseStringPromise } from 'xml2js';
import path from 'path';
import fs from 'fs/promises';
import logger from '../utils/logger.js';
import supabase from '../config/supabase.js';

/**
 * Procesa el CDR (Constancia de Recepción) de SUNAT
 */
export async function procesarCDR(cdrBase64, documentoId, empresaId) {
  try {
    if (!cdrBase64) {
      throw new Error('CDR Base64 vacío');
    }

    // Decodificar y guardar ZIP del CDR
    const cdrZipPath = path.join(process.cwd(), 'output', 'cdr', `R-CDR-${documentoId}.zip`);
    await decodificarBase64(cdrBase64, cdrZipPath);

    // Extraer ZIP
    const cdrDir = path.join(process.cwd(), 'output', 'cdr', `R-CDR-${documentoId}`);
    await extraerZIP(cdrZipPath, cdrDir);

    // Leer el XML del CDR
    const files = await fs.readdir(cdrDir);
    const xmlFile = files.find(f => f.endsWith('.xml'));
    
    if (!xmlFile) {
      throw new Error('No se encontró XML en el CDR');
    }

    const xmlPath = path.join(cdrDir, xmlFile);
    const xmlContent = await fs.readFile(xmlPath, 'utf-8');

    // Parsear XML del CDR
    const cdrData = await parsearCDRXML(xmlContent);

    logger.info(`CDR procesado: ${cdrData.codigoRespuesta} - ${cdrData.descripcionRespuesta}`);

    // Guardar CDR en base de datos
    const { data: cdrRecord, error } = await supabase
      .from('cdrs')
      .insert({
        documento_id: documentoId,
        codigo_respuesta: cdrData.codigoRespuesta,
        descripcion_respuesta: cdrData.descripcionRespuesta,
        notas: cdrData.notas,
        hash_cdr: cdrData.hash,
        cdr_content: xmlContent,
        cdr_zip_path: cdrZipPath
      })
      .select()
      .single();

    if (error) {
      logger.error(`Error al guardar CDR: ${error.message}`);
    }

    // Actualizar estado del documento
    await supabase
      .from('documentos')
      .update({
        estado: cdrData.codigoRespuesta === '0' ? 'aceptado' : 'rechazado',
        codigo_respuesta: cdrData.codigoRespuesta,
        descripcion_respuesta: cdrData.descripcionRespuesta,
        fecha_respuesta_sunat: new Date().toISOString(),
        cdr_path: cdrZipPath
      })
      .eq('id', documentoId);

    return {
      success: cdrData.codigoRespuesta === '0',
      cdrData,
      cdrPath: cdrZipPath
    };

  } catch (error) {
    logger.error(`Error al procesar CDR: ${error.message}`);
    throw error;
  }
}

/**
 * Parsea el XML del CDR para extraer información relevante
 */
async function parsearCDRXML(xmlContent) {
  try {
    const result = await parseStringPromise(xmlContent, {
      explicitArray: false,
      ignoreAttrs: false
    });

    // Navegar por la estructura del CDR
    const applicationResponse = result['ApplicationResponse'] || result;
    const documentResponse = applicationResponse['cac:DocumentResponse'];
    const response = documentResponse?.['cac:Response'];
    
    const codigoRespuesta = response?.['cbc:ResponseCode'] || '0';
    const descripcionRespuesta = response?.['cbc:Description'] || 'Procesado';
    
    // Extraer notas si existen
    let notas = [];
    if (response?.['cac:Status']?.['cbc:StatusReasonCode']) {
      const statusReasons = Array.isArray(response['cac:Status']['cbc:StatusReasonCode'])
        ? response['cac:Status']['cbc:StatusReasonCode']
        : [response['cac:Status']['cbc:StatusReasonCode']];
      notas = statusReasons.map(r => r._ || r);
    }

    // Hash del comprobante
    const hash = documentResponse?.['cac:DocumentReference']?.['cac:Attachment']?.['cac:ExternalReference']?.['cbc:URI']?.['_'] || null;

    return {
      codigoRespuesta: String(codigoRespuesta),
      descripcionRespuesta,
      notas: notas.join(', '),
      hash
    };

  } catch (error) {
    logger.error(`Error al parsear CDR XML: ${error.message}`);
    return {
      codigoRespuesta: 'PARSE_ERROR',
      descripcionRespuesta: 'Error al analizar CDR',
      notas: error.message,
      hash: null
    };
  }
}

/**
 * Interpreta el código de respuesta de SUNAT
 */
export function interpretarCodigoRespuesta(codigo) {
  const codigos = {
    '0': { tipo: 'exito', mensaje: 'Aceptado' },
    '98': { tipo: 'advertencia', mensaje: 'Aceptado con observaciones' },
    '99': { tipo: 'advertencia', mensaje: 'Pendiente de revisión' },
    '1000': { tipo: 'error', mensaje: 'El archivo ZIP no existe' },
    '1001': { tipo: 'error', mensaje: 'El archivo ZIP está vacío' },
    '1002': { tipo: 'error', mensaje: 'No se encontró el archivo XML' },
    '2000': { tipo: 'error', mensaje: 'Error de esquema XML' },
    '2001': { tipo: 'error', mensaje: 'Versión de UBL no válida' },
    '2002': { tipo: 'error', mensaje: 'Error en CustomizationID' },
    '4000': { tipo: 'error', mensaje: 'Documento referenciado no existe' },
    '4309': { tipo: 'error', mensaje: 'Error en cálculos de totales' }
  };

  return codigos[codigo] || { 
    tipo: 'desconocido', 
    mensaje: `Código ${codigo} no reconocido` 
  };
}

export default {
  procesarCDR,
  interpretarCodigoRespuesta
};
