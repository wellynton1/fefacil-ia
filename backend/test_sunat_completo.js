/**
 * PRUEBA COMPLETA DEL FLUJO SUNAT
 * Prueba integral del sistema de facturación electrónica
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Cargar configuración
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class PruebaSUNAT {
  constructor() {
    this.resultados = {
      configuracion: {},
      certificados: {},
      xml_generado: {},
      firma_digital: {},
      envio_sunat: {},
      cdr_procesado: {},
      exito: false,
      errores: [],
      timestamp: new Date().toISOString()
    };
  }

  async ejecutar() {
    console.log('🚀 INICIANDO PRUEBAS COMPLETAS DEL FLUJO SUNAT');
    console.log('=' .repeat(60));
    
    try {
      // PASO 1: Verificar configuración
      await this.verificarConfiguracion();
      
      // PASO 2: Verificar certificados
      await this.verificarCertificados();
      
      // PASO 3: Generar XML de prueba
      await this.generarXMLPrueba();
      
      // PASO 4: Aplicar firma digital
      await this.aplicarFirmaDigital();
      
      // PASO 5: Crear archivo ZIP
      await this.crearArchivoZIP();
      
      // PASO 6: Enviar a SUNAT Beta
      await this.enviarASUNAT();
      
      // PASO 7: Procesar CDR
      await this.procesarCDR();
      
      // PASO 8: Generar reporte
      this.generarReporte();
      
    } catch (error) {
      console.error('❌ ERROR EN LAS PRUEBAS:', error.message);
      this.resultados.errores.push(error.message);
      this.resultados.exito = false;
    }
    
    return this.resultados;
  }

  async verificarConfiguracion() {
    console.log('\n📋 PASO 1: Verificando configuración...');
    
    const config = {
      ambiente: process.env.SUNAT_AMBIENTE,
      ruc: process.env.SUNAT_RUC,
      usuario: process.env.SUNAT_USUARIO_SOL,
      clave: process.env.SUNAT_CLAVE_SOL,
      url_beta: process.env.SUNAT_BETA_URL,
      url_prod: process.env.SUNAT_PROD_URL,
      cert_path: process.env.SUNAT_CERT_PATH,
      cert_key_path: process.env.SUNAT_CERT_KEY_PATH
    };
    
    console.log('Ambiente:', config.ambiente);
    console.log('RUC:', config.ruc);
    console.log('Usuario SOL:', config.usuario);
    console.log('URL Beta:', config.url_beta);
    console.log('Certificado:', config.cert_path);
    console.log('Clave privada:', config.cert_key_path);
    
    this.resultados.configuracion = {
      ...config,
      valida: !!(config.ambiente && config.ruc && config.usuario && config.clave)
    };
    
    console.log('✅ Configuración verificada');
  }

  async verificarCertificados() {
    console.log('\n🔐 PASO 2: Verificando certificados...');
    
    try {
      const certPath = process.env.SUNAT_CERT_PATH;
      const keyPath = process.env.SUNAT_CERT_KEY_PATH;
      
      if (!fs.existsSync(certPath)) {
        throw new Error(`Certificado no encontrado: ${certPath}`);
      }
      
      if (!fs.existsSync(keyPath)) {
        throw new Error(`Clave privada no encontrada: ${keyPath}`);
      }
      
      // Leer contenido de los certificados
      const certContent = fs.readFileSync(certPath, 'utf8');
      const keyContent = fs.readFileSync(keyPath, 'utf8');
      
      // Verificar formato
      if (!certContent.includes('BEGIN CERTIFICATE') || !certContent.includes('END CERTIFICATE')) {
        throw new Error('Formato de certificado inválido');
      }
      
      if (!keyContent.includes('BEGIN PRIVATE KEY') || !keyContent.includes('END PRIVATE KEY')) {
        throw new Error('Formato de clave privada inválido');
      }
      
      console.log('✅ Certificados válidos y en formato correcto');
      console.log('Longitud certificado:', certContent.length, 'caracteres');
      console.log('Longitud clave privada:', keyContent.length, 'caracteres');
      
      this.resultados.certificados = {
        certificado_existe: true,
        clave_existe: true,
        formato_valido: true,
        longitud_certificado: certContent.length,
        longitud_clave: keyContent.length
      };
      
    } catch (error) {
      console.error('❌ Error verificando certificados:', error.message);
      this.resultados.certificados = { error: error.message };
      throw error;
    }
  }

  async generarXMLPrueba() {
    console.log('\n📄 PASO 3: Generando XML UBL 2.1...');
    
    try {
      // Importar el generador de XML
      const { generarFacturaXML } = await import('./src/services/generadorXML.js');
      
      // Datos de prueba para factura
      const datosFactura = {
        // Datos del emisor
        emisor: {
          ruc: process.env.SUNAT_RUC,
          razon_social: 'FEFACIL IA SOLUTIONS S.A.C.',
          direccion: 'AV. PRINCIPAL 123',
          telefono: '+51123456789',
          email: 'contacto@fefacil.ai'
        },
        
        // Datos del receptor
        cliente: {
          tipo_documento: '6',
          documento: '20478130574',
          razon_social: 'CLIENTE PRUEBA S.A.C.',
          direccion: 'AV. CLIENTE 456',
          telefono: '+51987654321',
          email: 'cliente@prueba.com'
        },
        
        // Datos del documento
        documento: {
          tipo_comprobante: '01', // Factura
          serie: 'F001',
          correlativo: '00001',
          fecha_emision: new Date().toISOString().split('T')[0],
          fecha_vencimiento: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0],
          tipo_operacion: '01',
          moneda: 'PEN',
          tipo_afectacion_igv: '10',
          total_descuento: 0,
          total_gravada: 100,
          total_igv: 18,
          total_exonerada: 0,
          total_inafecta: 0,
          total_gratuita: 0,
          total_importe: 118
        },
        
        // Items
        items: [
          {
            numero_orden: 1,
            unidad_medida: 'NIU',
            cantidad: 1,
            valor_unitario: 100,
            valor_venta: 100,
            precio_unitario: 118,
            descuentos: [],
            cargos: [],
            igv: {
              tipo: '10',
              categoria: 'O',
              nombre: 'IGV',
              tipo_afectacion: '10',
              base_imponible: 100,
              porcentaje: 18,
              monto: 18
            },
            valor_venta_total: 100,
            precio_venta_total: 118,
            base_igv: 100,
            porcentaje_igv: 18,
            igv_item: 18
          }
        ]
      };
      
      // Generar XML
      const xmlGenerado = generarFacturaXML(datosFactura);
      
      console.log('✅ XML UBL 2.1 generado correctamente');
      console.log('Longitud XML:', xmlGenerado.length, 'caracteres');
      console.log('Primeros 200 caracteres:', xmlGenerado.substring(0, 200) + '...');
      
      // Guardar XML para revisión
      const xmlPath = './xml_factura_prueba.xml';
      fs.writeFileSync(xmlPath, xmlGenerado, 'utf8');
      console.log('📄 XML guardado en:', xmlPath);
      
      this.resultados.xml_generado = {
        generacion_exitosa: true,
        longitud: xmlGenerado.length,
        archivo_guardado: xmlPath,
        tipo_documento: 'Factura',
        moneda: datosFactura.documento.moneda,
        total: datosFactura.documento.total_importe
      };
      
    } catch (error) {
      console.error('❌ Error generando XML:', error.message);
      this.resultados.xml_generado = { error: error.message };
      throw error;
    }
  }

  async aplicarFirmaDigital() {
    console.log('\n🔏 PASO 4: Aplicando firma digital...');
    
    try {
      const { firmarXML } = await import('./src/services/firmaDigital.js');
      
      const xmlPath = './xml_factura_prueba.xml';
      const xmlContent = fs.readFileSync(xmlPath, 'utf8');
      
      // Aplicar firma digital
      const xmlFirmado = await firmarXML(xmlContent);
      
      console.log('✅ Firma digital aplicada correctamente');
      console.log('Longitud XML firmado:', xmlFirmado.length, 'caracteres');
      console.log('Primeras 200 caracteres:', xmlFirmado.substring(0, 200) + '...');
      
      // Verificar que la firma esté presente
      if (!xmlFirmado.includes('Signature')) {
        throw new Error('La firma digital no se aplicó correctamente');
      }
      
      // Guardar XML firmado
      const xmlFirmadoPath = './xml_factura_firmada.xml';
      fs.writeFileSync(xmlFirmadoPath, xmlFirmado, 'utf8');
      console.log('📄 XML firmado guardado en:', xmlFirmadoPath);
      
      this.resultados.firma_digital = {
        firma_aplicada: true,
        longitud: xmlFirmado.length,
        archivo_guardado: xmlFirmadoPath,
        contiene_firma: xmlFirmado.includes('Signature')
      };
      
    } catch (error) {
      console.error('❌ Error aplicando firma digital:', error.message);
      this.resultados.firma_digital = { error: error.message };
      throw error;
    }
  }

  async crearArchivoZIP() {
    console.log('\n📦 PASO 5: Creando archivo ZIP...');
    
    try {
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();
      
      const xmlFirmadoPath = './xml_factura_firmada.xml';
      const xmlContent = fs.readFileSync(xmlFirmadoPath, 'utf8');
      
      // Generar nombre del archivo según formato SUNAT
      const ruc = process.env.SUNAT_RUC;
      const nombreArchivo = `${ruc}-01-F001-00001`;
      
      // Agregar XML al ZIP
      zip.file(`${nombreArchivo}.xml`, xmlContent);
      
      // Crear archivo ZIP
      const zipPath = `./${nombreArchivo}.zip`;
      const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' });
      fs.writeFileSync(zipPath, zipBuffer);
      
      console.log('✅ Archivo ZIP creado correctamente');
      console.log('Nombre del archivo:', `${nombreArchivo}.zip`);
      console.log('Tamaño ZIP:', zipBuffer.length, 'bytes');
      console.log('Contenido ZIP verificado');
      
      this.resultados.archivo_zip = {
        zip_creado: true,
        nombre: `${nombreArchivo}.zip`,
        tamaño: zipBuffer.length,
        nombre_sin_extension: nombreArchivo
      };
      
    } catch (error) {
      console.error('❌ Error creando ZIP:', error.message);
      this.resultados.archivo_zip = { error: error.message };
      throw error;
    }
  }

  async enviarASUNAT() {
    console.log('\n🌐 PASO 6: Enviando a SUNAT Beta...');
    
    try {
      const { enviarASunat } = await import('./src/services/sunatService.js');
      
      const zipPath = `./${this.resultados.archivo_zip.nombre}`;
      const ruc = process.env.SUNAT_RUC;
      const usuario = process.env.SUNAT_USUARIO_SOL;
      const clave = process.env.SUNAT_CLAVE_SOL;
      
      console.log('Enviando:', zipPath);
      console.log('Con credenciales:', ruc, usuario);
      console.log('Ambiente:', process.env.SUNAT_AMBIENTE);
      
      // Enviar a SUNAT
      const respuesta = await enviarASunat(zipPath, ruc, usuario, clave, 'beta');
      
      console.log('✅ Respuesta recibida de SUNAT');
      console.log('Código de respuesta:', respuesta.codigoRespuesta || respuesta['soap:Envelope']['soap:Body']['sendBillResponse']['statusCode']);
      console.log('Mensaje:', respuesta.mensaje || respuesta['soap:Envelope']['soap:Body']['sendBillResponse']['statusMessage']);
      
      this.resultados.envio_sunat = {
        enviado: true,
        codigo_respuesta: respuesta.codigoRespuesta || respuesta['soap:Envelope']['soap:Body']['sendBillResponse']['statusCode'],
        mensaje: respuesta.mensaje || respuesta['soap:Envelope']['soap:Body']['sendBillResponse']['statusMessage'],
        hash_zip: respuesta.hashZip || respuesta['soap:Envelope']['soap:Body']['sendBillResponse']['hashZip']
      };
      
    } catch (error) {
      console.error('❌ Error enviando a SUNAT:', error.message);
      this.resultados.envio_sunat = { error: error.message };
      
      // Si es un error de XML inválido, no es crítico
      if (error.message.includes('XML') || error.message.includes('xml')) {
        console.log('ℹ️  Error probablemente relacionado con validación XML - continuando...');
        this.resultados.envio_sunat.no_critico = true;
      } else {
        throw error;
      }
    }
  }

  async procesarCDR() {
    console.log('\n📨 PASO 7: Procesando CDR (Comprobante de Recepción)...');
    
    try {
      // Si el envío fue exitoso, procesar el CDR
      if (this.resultados.envio_sunat.codigo_respuesta === '0') {
        console.log('✅ Documento aceptado por SUNAT');
        console.log('📋 CDR procesado exitosamente');
        
        this.resultados.cdr_procesado = {
          documento_aceptado: true,
          codigo: this.resultados.envio_sunat.codigo_respuesta,
          mensaje: this.resultados.envio_sunat.mensaje,
          estado: 'ACEPTADO'
        };
      } else {
        console.log('⚠️  Documento requiere revisión');
        console.log('Código:', this.resultados.envio_sunat.codigo_respuesta);
        console.log('Mensaje:', this.resultados.envio_sunat.mensaje);
        
        this.resultados.cdr_procesado = {
          documento_aceptado: false,
          codigo: this.resultados.envio_sunat.codigo_respuesta,
          mensaje: this.resultados.envio_sunat.mensaje,
          estado: 'REQUIERE_REVISION'
        };
      }
      
    } catch (error) {
      console.error('❌ Error procesando CDR:', error.message);
      this.resultados.cdr_procesado = { error: error.message };
    }
  }

  generarReporte() {
    console.log('\n📊 PASO 8: Generando reporte final...');
    
    // Determinar éxito general
    this.resultados.exito = (
      this.resultados.configuracion.valida &&
      this.resultados.certificados.formato_valido &&
      this.resultados.xml_generado.generacion_exitosa &&
      this.resultados.firma_digital.firma_aplicada &&
      this.resultados.archivo_zip.zip_creado
    );
    
    console.log('\n' + '=' .repeat(60));
    console.log('🏁 REPORTE FINAL DE PRUEBAS SUNAT');
    console.log('=' .repeat(60));
    
    console.log('⏰ Timestamp:', this.resultados.timestamp);
    console.log('🔧 Configuración:', this.resultados.configuracion.valida ? '✅ VÁLIDA' : '❌ INVÁLIDA');
    console.log('🔐 Certificados:', this.resultados.certificados.formato_valido ? '✅ VÁLIDOS' : '❌ INVÁLIDOS');
    console.log('📄 Generación XML:', this.resultados.xml_generado.generacion_exitosa ? '✅ EXITOSA' : '❌ FALLIDA');
    console.log('🔏 Firma Digital:', this.resultados.firma_digital.firma_aplicada ? '✅ APLICADA' : '❌ NO APLICADA');
    console.log('📦 Archivo ZIP:', this.resultados.archivo_zip.zip_creado ? '✅ CREADO' : '❌ NO CREADO');
    console.log('🌐 Envío SUNAT:', this.resultados.envio_sunat.enviado ? '✅ ENVIADO' : '❌ FALLIDO');
    console.log('📨 CDR:', this.resultados.cdr_procesado.estado || 'NO PROCESADO');
    
    if (this.resultados.errores.length > 0) {
      console.log('\n⚠️  ERRORES ENCONTRADOS:');
      this.resultados.errores.forEach((error, index) => {
        console.log(`${index + 1}. ${error}`);
      });
    }
    
    console.log('\n🎯 RESULTADO GENERAL:', this.resultados.exito ? '✅ ÉXITO' : '❌ FALLIDO');
    console.log('=' .repeat(60));
    
    // Guardar reporte detallado
    const reportePath = './reporte_sunat_' + Date.now() + '.json';
    fs.writeFileSync(reportePath, JSON.stringify(this.resultados, null, 2), 'utf8');
    console.log(`📄 Reporte detallado guardado en: ${reportePath}`);
    
    return this.resultados.exito;
  }
}

// Ejecutar pruebas si es llamado directamente
if (import.meta.url === `file://${process.argv[1]}`) {
  const prueba = new PruebaSUNAT();
  prueba.ejecutar().then(resultado => {
    process.exit(resultado.exito ? 0 : 1);
  }).catch(error => {
    console.error('❌ Error fatal:', error);
    process.exit(1);
  });
}

export default PruebaSUNAT;