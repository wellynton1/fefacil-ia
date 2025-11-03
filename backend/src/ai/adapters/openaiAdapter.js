import OpenAI from 'openai';
import logger from '../../utils/logger.js';

/**
 * Adaptador para OpenAI
 */
export class OpenAIAdapter {
  constructor(apiKey, model = 'gpt-4o-mini') {
    this.client = new OpenAI({ apiKey });
    this.model = model;
  }

  /**
   * Genera respuesta usando OpenAI
   */
  async generarRespuesta(prompt, opciones = {}) {
    try {
      const response = await this.client.chat.completions.create({
        model: opciones.model || this.model,
        messages: [
          {
            role: 'system',
            content: 'Eres FEFACIL Assistant, un asistente experto en facturación electrónica y tributación peruana (SUNAT). Tu objetivo es ayudar a los contribuyentes a cumplir con sus obligaciones tributarias, detectar errores antes del envío a SUNAT y proporcionar asesoría preventiva.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: opciones.temperature || 0.7,
        max_tokens: opciones.maxTokens || 1000
      });

      const respuesta = response.choices[0].message.content;
      
      logger.info('Respuesta generada por OpenAI');
      
      return respuesta;

    } catch (error) {
      logger.error(`Error en OpenAI: ${error.message}`);
      throw new Error(`Error al contactar OpenAI: ${error.message}`);
    }
  }

  /**
   * Analiza documentos para detectar errores
   */
  async analizarDocumento(documento) {
    const prompt = `Analiza este comprobante electrónico y detecta posibles problemas o inconsistencias antes de enviarlo a SUNAT:

Tipo: ${documento.tipo_documento === '01' ? 'Factura' : documento.tipo_documento === '03' ? 'Boleta' : 'Nota'}
Serie: ${documento.serie}
Número: ${documento.correlativo}
Cliente: ${documento.cliente_razon_social} (${documento.cliente_tipo_doc}-${documento.cliente_numero_doc})
Importe Total: ${documento.moneda} ${documento.importe_total}
IGV: ${documento.suma_igv}

Revisa:
1. Validez de datos del cliente
2. Cálculos correctos de totales e IGV
3. Coherencia de montos
4. Posibles campos faltantes

Responde con:
- ✅ APTO o ⚠️ OBSERVACIONES o ❌ ERROR
- Lista de problemas encontrados (si los hay)
- Recomendaciones específicas`;

    return await this.generarRespuesta(prompt);
  }

  /**
   * Genera recordatorios de obligaciones tributarias
   */
  async generarRecordatorios(empresa, mes) {
    const prompt = `Como FEFACIL Assistant, genera recordatorios de obligaciones tributarias para:

RUC: ${empresa.ruc}
Razón Social: ${empresa.razon_social}
Mes: ${mes}

Incluye:
1. Vencimientos de PDT (Declaraciones mensuales)
2. Pago de impuestos (IGV, Renta)
3. Libros electrónicos
4. Otras obligaciones según calendario SUNAT

Formato de respuesta: Lista con fechas y conceptos específicos.`;

    return await this.generarRespuesta(prompt);
  }

  /**
   * Explica código de respuesta SUNAT
   */
  async explicarCodigoSUNAT(codigo, descripcion) {
    const prompt = `Explica de manera clara y práctica este código de error de SUNAT:

Código: ${codigo}
Descripción técnica: ${descripcion}

Proporciona:
1. ¿Qué significa este error?
2. ¿Por qué ocurre?
3. ¿Cómo solucionarlo? (pasos específicos)
4. ¿Cómo prevenirlo en el futuro?

Responde en lenguaje sencillo para usuarios no técnicos.`;

    return await this.generarRespuesta(prompt);
  }
}

export default OpenAIAdapter;
