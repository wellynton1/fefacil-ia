import axios from 'axios';
import FormData from 'form-data';
import logger from '../utils/logger.js';
import { convertirABase64 } from '../utils/fileUtils.js';

const SUNAT_BETA_URL = process.env.SUNAT_BETA_URL || 'https://e-beta.sunat.gob.pe/ol-ti-itcpfegem-beta/billService';
const SUNAT_PROD_URL = process.env.SUNAT_PROD_URL || 'https://e-factura.sunat.gob.pe/ol-ti-itcpfegem/billService';

/**
 * Envía el comprobante a SUNAT usando SOAP
 */
export async function enviarASunat(zipPath, ruc, usuario, clave, ambiente = 'beta') {
  try {
    const url = ambiente === 'beta' ? SUNAT_BETA_URL : SUNAT_PROD_URL;
    
    // Leer y convertir ZIP a base64
    const zipBase64 = await convertirABase64(zipPath);
    const nombreArchivo = zipPath.split('/').pop().replace('.zip', '');

    // Construir mensaje SOAP
    const soapEnvelope = construirSOAPEnvelope(nombreArchivo, zipBase64, ruc, usuario, clave);

    logger.info(`Enviando documento a SUNAT (${ambiente}): ${nombreArchivo}`);

    // Enviar petición SOAP
    const response = await axios.post(url, soapEnvelope, {
      headers: {
        'Content-Type': 'text/xml;charset=UTF-8',
        'SOAPAction': 'urn:sendBill'
      },
      timeout: 30000
    });

    logger.info('Respuesta recibida de SUNAT');

    // Procesar respuesta SOAP
    const resultado = procesarRespuestaSOAP(response.data);
    
    return resultado;

  } catch (error) {
    logger.error(`Error al enviar a SUNAT: ${error.message}`);
    
    if (error.response) {
      logger.error(`Respuesta SUNAT: ${JSON.stringify(error.response.data)}`);
      return {
        success: false,
        error: 'Error en respuesta de SUNAT',
        detalles: error.response.data
      };
    }
    
    throw error;
  }
}

/**
 * Construye el sobre SOAP para envío a SUNAT
 */
function construirSOAPEnvelope(fileName, contentFile, ruc, usuario, clave) {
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
      <fileName>${fileName}.zip</fileName>
      <contentFile>${contentFile}</contentFile>
    </ser:sendBill>
  </soapenv:Body>
</soapenv:Envelope>`;
}

/**
 * Procesa la respuesta SOAP de SUNAT
 */
function procesarRespuestaSOAP(soapResponse) {
  try {
    // Extraer el contenido del CDR (base64) de la respuesta
    const applicationResponseMatch = soapResponse.match(/<applicationResponse>(.*?)<\/applicationResponse>/s);
    
    if (!applicationResponseMatch) {
      // Buscar mensajes de error en la respuesta
      const faultStringMatch = soapResponse.match(/<faultstring>(.*?)<\/faultstring>/);
      const faultCodeMatch = soapResponse.match(/<faultcode>(.*?)<\/faultcode>/);
      
      return {
        success: false,
        codigoRespuesta: faultCodeMatch ? faultCodeMatch[1] : 'ERROR',
        descripcionRespuesta: faultStringMatch ? faultStringMatch[1] : 'Error desconocido',
        cdrBase64: null
      };
    }

    const cdrBase64 = applicationResponseMatch[1].trim();

    return {
      success: true,
      codigoRespuesta: '0',
      descripcionRespuesta: 'Comprobante aceptado',
      cdrBase64
    };

  } catch (error) {
    logger.error(`Error al procesar respuesta SOAP: ${error.message}`);
    return {
      success: false,
      codigoRespuesta: 'PARSE_ERROR',
      descripcionRespuesta: 'Error al procesar respuesta de SUNAT',
      cdrBase64: null
    };
  }
}

/**
 * Consulta el estado de un comprobante en SUNAT
 */
export async function consultarComprobante(tipoDoc, serie, numero, ruc, usuario, clave, ambiente = 'beta') {
  try {
    const url = ambiente === 'beta' 
      ? 'https://e-beta.sunat.gob.pe/ol-it-wsconscpegem/billConsultService'
      : 'https://e-factura.sunat.gob.pe/ol-it-wsconscpegem/billConsultService';

    const soapEnvelope = `<?xml version="1.0" encoding="UTF-8"?>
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
    <ser:getStatus>
      <rucComprobante>${ruc}</rucComprobante>
      <tipoComprobante>${tipoDoc}</tipoComprobante>
      <serieComprobante>${serie}</serieComprobante>
      <numeroComprobante>${numero}</numeroComprobante>
    </ser:getStatus>
  </soapenv:Body>
</soapenv:Envelope>`;

    const response = await axios.post(url, soapEnvelope, {
      headers: {
        'Content-Type': 'text/xml;charset=UTF-8',
        'SOAPAction': 'urn:getStatus'
      }
    });

    return procesarRespuestaConsulta(response.data);

  } catch (error) {
    logger.error(`Error al consultar comprobante: ${error.message}`);
    throw error;
  }
}

/**
 * Procesa respuesta de consulta
 */
function procesarRespuestaConsulta(soapResponse) {
  const statusCodeMatch = soapResponse.match(/<statusCode>(.*?)<\/statusCode>/);
  const statusMessageMatch = soapResponse.match(/<statusMessage>(.*?)<\/statusMessage>/);

  return {
    codigo: statusCodeMatch ? statusCodeMatch[1] : null,
    mensaje: statusMessageMatch ? statusMessageMatch[1] : null
  };
}

export default {
  enviarASunat,
  consultarComprobante
};
