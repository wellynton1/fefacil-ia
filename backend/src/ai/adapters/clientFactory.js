import OpenAIAdapter from './openaiAdapter.js';
import GeminiAdapter from './geminiAdapter.js';
import logger from '../../utils/logger.js';

/**
 * Fábrica de clientes IA
 * Retorna el adaptador apropiado según la configuración
 */
export function getAIClient() {
  const provider = process.env.IA_PROVIDER || 'openai';
  const apiKey = process.env.IA_API_KEY;
  const model = process.env.IA_MODEL;

  if (!apiKey) {
    logger.warn('IA_API_KEY no configurada. El asistente IA no estará disponible.');
    return null;
  }

  logger.info(`Inicializando cliente IA: ${provider} con modelo ${model}`);

  switch (provider.toLowerCase()) {
    case 'openai':
      return new OpenAIAdapter(apiKey, model);
    
    case 'gemini':
      return new GeminiAdapter(apiKey, model);
    
    // Otros proveedores pueden agregarse aquí:
    // case 'anthropic':
    //   return new AnthropicAdapter(apiKey, model);
    // case 'local':
    //   return new LocalAdapter(apiKey, model);
    
    default:
      logger.error(`Proveedor de IA no válido: ${provider}`);
      throw new Error(`Proveedor de IA no soportado: ${provider}`);
  }
}

export default { getAIClient };
