import express from 'express';
import { 
  obtenerLibroVentas, 
  obtenerBalanceComprobacion, 
  obtenerEstadoResultados 
} from '../contabilidad/contabilidadService.js';
import supabase from '../config/supabase.js';
import logger from '../utils/logger.js';

const router = express.Router();

/**
 * GET /api/contabilidad/libro-ventas - Obtener libro de ventas
 */
router.get('/libro-ventas', async (req, res) => {
  try {
    const { empresa_id, fecha_inicio, fecha_fin } = req.query;

    if (!empresa_id || !fecha_inicio || !fecha_fin) {
      return res.status(400).json({
        success: false,
        error: 'Parámetros requeridos: empresa_id, fecha_inicio, fecha_fin'
      });
    }

    const libroVentas = await obtenerLibroVentas(empresa_id, fecha_inicio, fecha_fin);

    res.json({
      success: true,
      periodo: { inicio: fecha_inicio, fin: fecha_fin },
      registros: libroVentas
    });

  } catch (error) {
    logger.error(`Error en libro de ventas: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/contabilidad/balance - Obtener balance de comprobación
 */
router.get('/balance', async (req, res) => {
  try {
    const { empresa_id, fecha_inicio, fecha_fin } = req.query;

    if (!empresa_id || !fecha_inicio || !fecha_fin) {
      return res.status(400).json({
        success: false,
        error: 'Parámetros requeridos: empresa_id, fecha_inicio, fecha_fin'
      });
    }

    const balance = await obtenerBalanceComprobacion(empresa_id, fecha_inicio, fecha_fin);

    res.json({
      success: true,
      periodo: { inicio: fecha_inicio, fin: fecha_fin },
      balance
    });

  } catch (error) {
    logger.error(`Error en balance: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/contabilidad/estado-resultados - Obtener estado de resultados
 */
router.get('/estado-resultados', async (req, res) => {
  try {
    const { empresa_id, fecha_inicio, fecha_fin } = req.query;

    if (!empresa_id || !fecha_inicio || !fecha_fin) {
      return res.status(400).json({
        success: false,
        error: 'Parámetros requeridos: empresa_id, fecha_inicio, fecha_fin'
      });
    }

    const estadoResultados = await obtenerEstadoResultados(empresa_id, fecha_inicio, fecha_fin);

    res.json({
      success: true,
      estadoResultados
    });

  } catch (error) {
    logger.error(`Error en estado de resultados: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/contabilidad/asientos - Obtener asientos contables
 */
router.get('/asientos', async (req, res) => {
  try {
    const { empresa_id, fecha_inicio, fecha_fin } = req.query;

    let query = supabase.from('asientos_contables').select('*');

    if (empresa_id) query = query.eq('empresa_id', empresa_id);
    if (fecha_inicio) query = query.gte('fecha_asiento', fecha_inicio);
    if (fecha_fin) query = query.lte('fecha_asiento', fecha_fin);

    query = query.order('fecha_asiento', { ascending: false });

    const { data, error } = await query;

    if (error) throw error;

    res.json({
      success: true,
      asientos: data
    });

  } catch (error) {
    logger.error(`Error en asientos: ${error.message}`);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
