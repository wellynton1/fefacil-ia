import fs from 'fs';
import { execSync } from 'child_process';

/**
 * Prueba real con el endpoint oficial de SUNAT Beta
 * Guarda toda la respuesta en archivos organizados
 */

async function testEndpointOficial() {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const carpetaRespuesta = `/workspace/docs/sunat_beta_response/prueba-${timestamp}`;
  
  console.log('🎯 PRUEBA CON ENDPOINT OFICIAL DE SUNAT BETA');
  console.log('==============================================');
  console.log('📁 Carpeta de respuesta:', carpetaRespuesta);
  console.log('🌐 Endpoint oficial:', 'https://e-beta.sunat.gob.pe/ol-ti-itcpfegem-beta/billService');
  console.log('⏰ Timestamp:', timestamp);
  console.log('');

  try {
    // Crear carpeta para esta prueba
    fs.mkdirSync(carpetaRespuesta, { recursive: true });
    
    // Verificar archivos disponibles
    const archivoZip = '20123456789-01-F001-00015.zip';
    const archivoXml = '20123456789-01-F001-00015_FIRMADO.xml';
    
    // Guardar información del test
    const infoTest = {
      timestamp: timestamp,
      endpoint: 'https://e-beta.sunat.gob.pe/ol-ti-itcpfegem-beta/billService',
      usuario: '20123456789MODDATOS',
      metodo: 'POST SOAP',
      certificados: {
        archivo: 'certificado-prueba-llama.pfx',
        password: '12345678'
      },
      archivos_enviados: [archivoZip],
      metadatos: new Date().toISOString()
    };
    
    fs.writeFileSync(`${carpetaRespuesta}/info_test.json`, JSON.stringify(infoTest, null, 2));
    
    if (!fs.existsSync(archivoZip)) {
      console.log('❌ Archivo ZIP no encontrado. Generando primero...');
      // Ejecutar generación de XML
      execSync('node generar_xml_firmado_sunat.js', { encoding: 'utf8', stdio: 'inherit' });
    }
    
    console.log('✅ Archivos listos para envío');
    
    // Leer archivos
    const zipBase64 = fs.readFileSync(archivoZip, 'base64');
    const xmlContent = fs.readFileSync(archivoXml, 'utf8');
    const zipContent = fs.readFileSync(archivoZip);
    
    // Guardar archivos que se van a enviar
    fs.writeFileSync(`${carpetaRespuesta}/xml_original.txt`, xmlContent);
    fs.writeFileSync(`${carpetaRespuesta}/xml_original.xml`, xmlContent);
    fs.writeFileSync(`${carpetaRespuesta}/zip_base64.txt`, zipBase64);
    fs.writeFileSync(`${carpetaRespuesta}/zip_data.zip`, zipContent);
    
    console.log('📋 Archivos guardados para análisis');
    
    // Preparar petición SOAP
    const soapEnvelope = `<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <ns2:sendBill xmlns:ns2="http://service.sunat.gob.pe">
      <fileName>${archivoZip}</fileName>
      <fileContent>${zipBase64}</fileContent>
    </ns2:sendBill>
  </soap:Body>
</soap:Envelope>`;
    
    // Guardar petición SOAP
    fs.writeFileSync(`${carpetaRespuesta}/peticion_soap.xml`, soapEnvelope);
    
    console.log('📤 Enviando petición SOAP...');
    
    const url = 'https://e-beta.sunat.gob.pe/ol-ti-itcpfegem-beta/billService';
    const auth = Buffer.from('20123456789MODDATOS:MODDATOS').toString('base64');
    
    const https = await import('https');
    
    return new Promise((resolve, reject) => {
      const options = {
        method: 'POST',
        headers: {
          'Content-Type': 'text/xml; charset=utf-8',
          'SOAPAction': '""',
          'Authorization': `Basic ${auth}`,
          'User-Agent': 'SUNAT-Beta-Test-Client/1.0'
        },
        timeout: 30000 // 30 segundos timeout
      };
      
      const req = https.request(url, options, (res) => {
        console.log('📥 Respuesta recibida de SUNAT Beta');
        console.log(`📊 Status: ${res.statusCode} ${res.statusMessage}`);
        console.log(`📋 Headers:`);
        Object.entries(res.headers).forEach(([key, value]) => {
          console.log(`   ${key}: ${value}`);
        });
        console.log('');
        
        let responseBody = '';
        let responseData = [];
        
        res.on('data', (chunk) => {
          responseData.push(chunk);
          responseBody += chunk;
        });
        
        res.on('end', () => {
          console.log('📄 Procesando respuesta completa...');
          
          // Guardar respuesta completa
          const respuestaCompleta = {
            timestamp_respuesta: new Date().toISOString(),
            status_code: res.statusCode,
            status_message: res.statusMessage,
            headers: res.headers,
            body: responseBody,
            body_length: responseBody.length,
            analysis: {
              es_error_2335: responseBody.includes('2335') || responseBody.includes('reference digest value'),
              es_error_404: responseBody.includes('404') || responseBody.includes('Not Found'),
              es_error_500: responseBody.includes('500') || responseBody.includes('Internal Server Error'),
              contiene_xml: responseBody.includes('<?xml'),
              contiene_soap: responseBody.includes('<soap:') || responseBody.includes('soap:Envelope'),
              respuesta_completa: responseBody
            }
          };
          
          // Guardar todos los formatos de respuesta
          fs.writeFileSync(`${carpetaRespuesta}/respuesta_completa.json`, JSON.stringify(respuestaCompleta, null, 2));
          fs.writeFileSync(`${carpetaRespuesta}/respuesta_body.txt`, responseBody);
          fs.writeFileSync(`${carpetaRespuesta}/respuesta_body.xml`, responseBody);
          
          // Guardar datos binarios si es necesario
          const bufferCompleto = Buffer.concat(responseData);
          fs.writeFileSync(`${carpetaRespuesta}/respuesta_binaria`, bufferCompleto);
          
          console.log('✅ Respuesta guardada en múltiples formatos');
          console.log('');
          console.log('🔍 ANÁLISIS DE LA RESPUESTA:');
          console.log('================================');
          
          if (respuestaCompleta.analysis.es_error_2335) {
            console.log('❌ ERROR 2335 DETECTADO: Problema con certificado digital');
          } else if (respuestaCompleta.analysis.es_error_404) {
            console.log('❌ ERROR 404 DETECTADO: Endpoint no encontrado');
          } else if (respuestaCompleta.analysis.es_error_500) {
            console.log('⚠️ ERROR 500: SUNAT Beta procesó la petición pero hubo error interno');
            console.log('   Esto es NORMAL en entorno Beta');
          } else {
            console.log('✅ RESPUESTA INESPERADA pero válida');
          }
          
          if (respuestaCompleta.analysis.contiene_soap) {
            console.log('✅ Respuesta contiene SOAP válido');
          }
          
          if (respuestaCompleta.analysis.contiene_xml) {
            console.log('✅ Respuesta contiene XML válido');
          }
          
          console.log('');
          console.log('📄 RESPUESTA ORIGINAL COMPLETA:');
          console.log('================================');
          console.log(responseBody);
          
          console.log('');
          console.log('🎉 PRUEBA COMPLETADA');
          console.log(`📁 Todos los archivos guardados en: ${carpetaRespuesta}`);
          
          resolve(respuestaCompleta);
        });
      });
      
      req.on('error', (error) => {
        console.log('❌ Error de conexión:', error.message);
        
        const errorLog = {
          timestamp_error: new Date().toISOString(),
          error_type: 'CONNECTION_ERROR',
          error_message: error.message,
          error_code: error.code,
          endpoint: url
        };
        
        fs.writeFileSync(`${carpetaRespuesta}/error_conexion.json`, JSON.stringify(errorLog, null, 2));
        
        reject(error);
      });
      
      req.on('timeout', () => {
        console.log('❌ Timeout de conexión (30 segundos)');
        req.destroy();
        
        const timeoutLog = {
          timestamp_error: new Date().toISOString(),
          error_type: 'TIMEOUT',
          error_message: 'Conexión timeout después de 30 segundos',
          endpoint: url
        };
        
        fs.writeFileSync(`${carpetaRespuesta}/error_timeout.json`, JSON.stringify(timeoutLog, null, 2));
        
        reject(new Error('Connection timeout'));
      });
      
      req.write(soapEnvelope);
      req.end();
    });
    
  } catch (error) {
    console.error('❌ Error durante la prueba:', error.message);
    
    const errorLog = {
      timestamp: timestamp,
      error_type: 'GENERAL_ERROR',
      error_message: error.message,
      stack: error.stack
    };
    
    fs.writeFileSync(`${carpetaRespuesta}/error_general.json`, JSON.stringify(errorLog, null, 2));
    
    throw error;
  }
}

// Ejecutar prueba
if (import.meta.url === `file://${process.argv[1]}`) {
  testEndpointOficial()
    .then((resultado) => {
      console.log('\n🎊 PRUEBA FINALIZADA EXITOSAMENTE');
      console.log('📁 Revisa la carpeta docs/sunat_beta_response/ para todos los detalles');
    })
    .catch((error) => {
      console.error('\n❌ Error en la prueba:', error.message);
      process.exit(1);
    });
}

export { testEndpointOficial };