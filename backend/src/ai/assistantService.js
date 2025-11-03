import { getAIClient } from './adapters/clientFactory.js';
import logger from '../utils/logger.js';

let aiClient = null;

/**
 * Inicializa el cliente de IA
 */
export function initAI() {
  try {
    aiClient = getAIClient();
    if (aiClient) {
      logger.info('FEFACIL Assistant (IA) inicializado correctamente');
    } else {
      logger.warn('FEFACIL Assistant deshabilitado (no hay configuración de IA)');
    }
  } catch (error) {
    logger.error(`Error al inicializar IA: ${error.message}`);
  }
}

/**
 * Analiza un documento antes de enviarlo a SUNAT
 */
export async function analizarDocumento(documento) {
  if (!aiClient) {
    return {
      disponible: false,
      mensaje: 'Asistente IA no configurado'
    };
  }

  try {
    const analisis = await aiClient.analizarDocumento(documento);
    
    return {
      disponible: true,
      analisis
    };
  } catch (error) {
    logger.error(`Error en análisis IA: ${error.message}`);
    return {
      disponible: true,
      error: error.message
    };
  }
}

/**
 * Genera recordatorios de obligaciones tributarias
 */
export async function generarRecordatorios(empresa, mes) {
  if (!aiClient) {
    return {
      disponible: false,
      mensaje: 'Asistente IA no configurado'
    };
  }

  try {
    const recordatorios = await aiClient.generarRecordatorios(empresa, mes);
    
    return {
      disponible: true,
      recordatorios
    };
  } catch (error) {
    logger.error(`Error al generar recordatorios: ${error.message}`);
    return {
      disponible: true,
      error: error.message
    };
  }
}

/**
 * Explica un código de respuesta de SUNAT
 */
export async function explicarCodigoSUNAT(codigo, descripcion) {
  if (!aiClient) {
    return {
      disponible: false,
      mensaje: 'Asistente IA no configurado'
    };
  }

  try {
    const explicacion = await aiClient.explicarCodigoSUNAT(codigo, descripcion);
    
    return {
      disponible: true,
      explicacion
    };
  } catch (error) {
    logger.error(`Error al explicar código: ${error.message}`);
    return {
      disponible: true,
      error: error.message
    };
  }
}

/**
 * Chat general con el asistente
 */
export async function chatConAsistente(mensaje, contexto = {}) {
  if (!aiClient) {
    return {
      disponible: false,
      mensaje: 'Asistente IA no configurado'
    };
  }

  try {
    let prompt = mensaje;
    
    // Agregar contexto si está disponible
    if (contexto.empresa) {
      prompt = `Contexto: Empresa RUC ${contexto.empresa.ruc} - ${contexto.empresa.razon_social}\n\n${mensaje}`;
    }
    
    const respuesta = await aiClient.generarRespuesta(prompt);
    
    return {
      disponible: true,
      respuesta
    };
  } catch (error) {
    logger.error(`Error en chat IA: ${error.message}`);
    return {
      disponible: true,
      error: error.message
    };
  }
}

/**
 * Detecta problemas preventivos en documentos recientes
 */
export async function detectarProblemasPreventivos(documentos) {
  if (!aiClient) {
    return {
      disponible: false,
      mensaje: 'Asistente IA no configurado'
    };
  }

  try {
    const prompt = `Analiza estos últimos documentos emitidos y detecta patrones problemáticos o áreas de riesgo:

${documentos.map((d, i) => `
${i + 1}. ${d.tipo_documento === '01' ? 'Factura' : 'Boleta'} ${d.serie}-${d.correlativo}
   Cliente: ${d.cliente_razon_social}
   Total: ${d.moneda} ${d.importe_total}
   Estado: ${d.estado}
   ${d.codigo_respuesta ? `Respuesta SUNAT: ${d.codigo_respuesta}` : ''}
`).join('\n')}

Identifica:
1. Errores recurrentes
2. Patrones de rechazo
3. Clientes con datos inconsistentes
4. Recomendaciones para mejorar`;

    const analisis = await aiClient.generarRespuesta(prompt);
    
    return {
      disponible: true,
      analisis
    };
  } catch (error) {
    logger.error(`Error en análisis preventivo: ${error.message}`);
    return {
      disponible: true,
      error: error.message
    };
  }
}

export default {
  initAI,
  analizarDocumento,
  generarRecordatorios,
  explicarCodigoSUNAT,
  chatConAsistente,
  detectarProblemasPreventivos
};
