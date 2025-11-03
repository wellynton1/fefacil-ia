import axios from 'axios';
import fs from 'fs';
import path from 'path';

// Cargar configuración del entorno
const config = {
  ruc: '20123456789',
  usuario: 'MODDATOS',
  clave: 'moddatos',
  urlBeta: 'https://e-beta.sunat.gob.pe/ol-ti-itcpfegem-beta/billService'
};

// Función para leer archivo como base64
function leerArchivoComoBase64(rutaArchivo) {
  try {
    const contenido = fs.readFileSync(rutaArchivo);
    return contenido.toString('base64');
  } catch (error) {
    console.error(`Error al leer archivo ${rutaArchivo}:`, error.message);
    return null;
  }
}

// Función para construir el sobre SOAP
function construirSOAPEnvelope(nombreArchivo, contenidoBase64, ruc, usuario, clave) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" 
                  xmlns:ser="http://service.sunat.gob.pe" 
                  xmlns:wsse="http://docs.oasis-open.org/wss/2004/01/oasis-200401-wss-wssecurity-secext-1.0.xsd">
  <soapenv:Header>
    <wsse:Security>
      <wsse:UsernameToken>
        <wsse:Username>${ruc}${usuario}</wsse:Username>
        <wsse:Password>${clave}</wsse:Password>
      </wsse:UsernameToken>
    </wsse:Security>
  </soapenv:Header>
  <soapenv:Body>
    <ser:sendBill>
      <fileName>${nombreArchivo}</fileName>
      <contentFile>${contenidoBase64}</contentFile>
    </ser:sendBill>
  </soapenv:Body>
</soapenv:Envelope>`;
}

// Función para procesar respuesta SOAP
function procesarRespuestaSOAP(respuestaSOAP) {
  console.log('=== RESPUESTA SOAP COMPLETA ===');
  console.log(respuestaSOAP);
  console.log('================================\n');
  
  try {
    // Buscar el CDR (applicationResponse)
    const matchCDR = respuestaSOAP.match(/<applicationResponse>(.*?)<\/applicationResponse>/s);
    if (matchCDR) {
      console.log('✅ CDR ENCONTRADO EN LA RESPUESTA');
      return {
        exito: true,
        tipo: 'CDR',
        cdrBase64: matchCDR[1].trim(),
        mensaje: 'Comprobante procesado correctamente'
      };
    }

    // Buscar errores SOAP
    const matchFaultString = respuestaSOAP.match(/<faultstring>(.*?)<\/faultstring>/);
    const matchFaultCode = respuestaSOAP.match(/<faultcode>(.*?)<\/faultcode>/);
    
    if (matchFaultString || matchFaultCode) {
      console.log('❌ ERROR SOAP ENCONTRADO');
      return {
        exito: false,
        tipo: 'ERROR_SOAP',
        faultString: matchFaultString ? matchFaultString[1].trim() : '',
        faultCode: matchFaultCode ? matchFaultCode[1].trim() : '',
        mensaje: 'Error en el servicio SOAP'
      };
    }

    // Si no hay CDR ni errores evidentes, buscar otros indicadores
    const hasApplicationResponse = respuestaSOAP.includes('<applicationResponse>');
    const hasFault = respuestaSOAP.includes('<fault');
    
    if (hasApplicationResponse) {
      return {
        exito: true,
        tipo: 'RESPUESTA_SIN_CDR',
        mensaje: 'Respuesta recibida pero CDR no detectado'
      };
    } else if (hasFault) {
      return {
        exito: false,
        tipo: 'ERROR_FAULT',
        mensaje: 'Error SOAP detectado en la respuesta'
      };
    } else {
      return {
        exito: false,
        tipo: 'RESPUESTA_DESCONOCIDA',
        mensaje: 'Respuesta no reconocida como exitosa o errónea'
      };
    }

  } catch (error) {
    console.error('Error al procesar respuesta SOAP:', error);
    return {
      exito: false,
      tipo: 'ERROR_PROCESAMIENTO',
      mensaje: `Error al procesar respuesta: ${error.message}`
    };
  }
}

// Función principal de prueba
async function probarConexionSunatBeta() {
  console.log('🚀 INICIANDO PRUEBA DE CONEXIÓN CON SUNAT BETA');
  console.log('================================================\n');

  try {
    // Verificar que existe el archivo ZIP
    const archivoZIP = './20123456789-01-F001-00015.zip';
    if (!fs.existsSync(archivoZIP)) {
      throw new Error(`Archivo ZIP no encontrado: ${archivoZIP}`);
    }

    console.log(`📁 Archivo encontrado: ${archivoZIP}`);
    
    // Leer y convertir ZIP a base64
    const zipBase64 = leerArchivoComoBase64(archivoZIP);
    if (!zipBase64) {
      throw new Error('No se pudo convertir el archivo ZIP a base64');
    }

    console.log(`🔢 Archivo convertido a base64 (${zipBase64.length} caracteres)`);
    
    // Construir sobre SOAP
    const nombreArchivo = '20123456789-01-F001-00015.zip';
    const sobreSOAP = construirSOAPEnvelope(
      nombreArchivo,
      zipBase64,
      config.ruc,
      config.usuario,
      config.clave
    );

    console.log('📤 Enviando solicitud a SUNAT Beta...');
    console.log(`🌐 URL: ${config.urlBeta}`);
    console.log(`👤 Usuario: ${config.ruc}${config.usuario}`);
    console.log(`🔑 Contraseña: ${config.clave}\n`);

    // Enviar petición a SUNAT
    const respuesta = await axios.post(config.urlBeta, sobreSOAP, {
      headers: {
        'Content-Type': 'text/xml;charset=UTF-8',
        'SOAPAction': 'urn:sendBill'
      },
      timeout: 45000, // 45 segundos para conexiones lentas
      validateStatus: (status) => status < 500 // No lanzar error en códigos 4xx
    });

    console.log(`📊 Código de estado HTTP: ${respuesta.status}`);
    console.log(`📏 Tamaño de respuesta: ${respuesta.data.length} caracteres\n`);

    // Procesar respuesta
    const resultado = procesarRespuestaSOAP(respuesta.data);

    console.log('=== RESULTADO FINAL ===');
    console.log(`Estado: ${resultado.exito ? '✅ ÉXITO' : '❌ ERROR'}`);
    console.log(`Tipo: ${resultado.tipo}`);
    console.log(`Mensaje: ${resultado.mensaje}`);
    
    if (resultado.faultCode) {
      console.log(`Código de falla: ${resultado.faultCode}`);
    }
    if (resultado.faultString) {
      console.log(`Descripción de falla: ${resultado.faultString}`);
    }

    // Guardar respuesta completa para análisis
    const timestamp = Date.now();
    const archivoRespuesta = `./respuesta_sunat_beta_${timestamp}.xml`;
    fs.writeFileSync(archivoRespuesta, respuesta.data);
    console.log(`💾 Respuesta completa guardada en: ${archivoRespuesta}`);

    if (resultado.cdrBase64) {
      // Decodificar y guardar CDR
      const cdrBuffer = Buffer.from(resultado.cdrBase64, 'base64');
      const archivoCDR = `./CDR_sunat_beta_${timestamp}.zip`;
      fs.writeFileSync(archivoCDR, cdrBuffer);
      console.log(`📋 CDR guardado en: ${archivoCDR}`);
    }

    return resultado;

  } catch (error) {
    console.error('❌ ERROR EN LA PRUEBA DE CONEXIÓN:');
    console.error(`Mensaje: ${error.message}`);
    
    if (error.response) {
      console.error(`Código HTTP: ${error.response.status}`);
      console.error(`Respuesta del servidor:`);
      console.error(error.response.data);
    } else if (error.request) {
      console.error('Sin respuesta del servidor (timeout o red)');
    }
    
    return {
      exito: false,
      tipo: 'ERROR_CONEXION',
      mensaje: error.message
    };
  }
}

// Ejecutar prueba si es llamado directamente
if (import.meta.url === `file://${process.argv[1]}`) {
  probarConexionSunatBeta().then(resultado => {
    console.log('\n🎯 PRUEBA COMPLETADA');
    process.exit(resultado.exito ? 0 : 1);
  }).catch(error => {
    console.error('💥 ERROR CRÍTICO:', error);
    process.exit(1);
  });
}

export { probarConexionSunatBeta };