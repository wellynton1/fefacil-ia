import express from 'express';
import supabase from '../config/supabase.js';
import logger from '../utils/logger.js';

const router = express.Router();

/**
 * POST /api/correlativos/siguiente - Obtener siguiente correlativo
 */
router.post('/siguiente', async (req, res) => {
  try {
    const { empresa_id, tipo_documento, serie } = req.body;

    if (!empresa_id || !tipo_documento || !serie) {
      return res.status(400).json({
        success: false,
        error: 'Parámetros requeridos: empresa_id, tipo_documento, serie'
      });
    }

    // Llamar a la función de PostgreSQL
    const { data, error } = await supabase
      .rpc('obtener_siguiente_correlativo', {
        p_empresa_id: empresa_id,
        p_tipo_documento: tipo_documento,
        p_serie: serie
      });

    if (error) {
      logger.error(`Error al obtener correlativo: ${error.message}`);
      throw error;
    }

    logger.info(`Correlativo generado: ${data} para ${tipo_documento}-${serie}`);

    res.json({
      success: true,
      correlativo: data
    });

  } catch (error) {
    logger.error(`Error en correlativo: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/correlativos/empresa/:empresaId - Listar series de una empresa
 */
router.get('/empresa/:empresaId', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('series_correlativos')
      .select('*')
      .eq('empresa_id', req.params.empresaId)
      .order('tipo_documento');

    if (error) throw error;

    res.json({
      success: true,
      series: data
    });

  } catch (error) {
    logger.error(`Error al listar series: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
