import express from 'express';
import { 
  analizarDocumento, 
  generarRecordatorios, 
  explicarCodigoSUNAT, 
  chatConAsistente,
  detectarProblemasPreventivos 
} from '../ai/assistantService.js';
import supabase from '../config/supabase.js';
import logger from '../utils/logger.js';

const router = express.Router();

/**
 * POST /api/ia/analizar-documento - Analiza un documento antes del envío
 */
router.post('/analizar-documento', async (req, res) => {
  try {
    const { documento } = req.body;

    const resultado = await analizarDocumento(documento);

    res.json(resultado);

  } catch (error) {
    logger.error(`Error en análisis IA: ${error.message}`);
    res.status(500).json({
      disponible: true,
      error: error.message
    });
  }
});

/**
 * POST /api/ia/recordatorios - Genera recordatorios tributarios
 */
router.post('/recordatorios', async (req, res) => {
  try {
    const { empresa, mes } = req.body;

    const resultado = await generarRecordatorios(empresa, mes);

    res.json(resultado);

  } catch (error) {
    logger.error(`Error en recordatorios IA: ${error.message}`);
    res.status(500).json({
      disponible: true,
      error: error.message
    });
  }
});

/**
 * POST /api/ia/explicar-codigo - Explica código de SUNAT
 */
router.post('/explicar-codigo', async (req, res) => {
  try {
    const { codigo, descripcion } = req.body;

    const resultado = await explicarCodigoSUNAT(codigo, descripcion);

    res.json(resultado);

  } catch (error) {
    logger.error(`Error al explicar código: ${error.message}`);
    res.status(500).json({
      disponible: true,
      error: error.message
    });
  }
});

/**
 * POST /api/ia/chat - Chat con el asistente
 */
router.post('/chat', async (req, res) => {
  try {
    const { mensaje, contexto } = req.body;

    const resultado = await chatConAsistente(mensaje, contexto);

    res.json(resultado);

  } catch (error) {
    logger.error(`Error en chat IA: ${error.message}`);
    res.status(500).json({
      disponible: true,
      error: error.message
    });
  }
});

/**
 * POST /api/ia/detectar-problemas - Detecta problemas preventivos
 */
router.post('/detectar-problemas', async (req, res) => {
  try {
    const { empresa_id } = req.body;

    // Obtener últimos 10 documentos
    const { data: documentos, error } = await supabase
      .from('documentos')
      .select('*')
      .eq('empresa_id', empresa_id)
      .order('fecha_emision', { ascending: false })
      .limit(10);

    if (error) throw error;

    const resultado = await detectarProblemasPreventivos(documentos);

    res.json(resultado);

  } catch (error) {
    logger.error(`Error en detección preventiva: ${error.message}`);
    res.status(500).json({
      disponible: true,
      error: error.message
    });
  }
});

/**
 * GET /api/ia/estado - Verifica estado del asistente IA
 */
router.get('/estado', (req, res) => {
  const disponible = process.env.IA_API_KEY ? true : false;
  const proveedor = process.env.IA_PROVIDER || 'no configurado';
  const modelo = process.env.IA_MODEL || 'no configurado';

  res.json({
    disponible,
    proveedor,
    modelo,
    mensaje: disponible 
      ? 'FEFACIL Assistant está operativo' 
      : 'Configure IA_API_KEY para habilitar el asistente'
  });
});

export default router;
