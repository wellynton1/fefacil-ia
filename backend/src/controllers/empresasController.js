import express from 'express';
import { createClient } from '@supabase/supabase-js';
import logger from '../utils/logger.js';
import { verifyToken } from '../middlewares/auth.js';

const router = express.Router();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

/**
 * GET /api/empresas
 * Listar todas las empresas
 */
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('empresas')
      .select('*')
      .order('razon_social');

    if (error) throw error;

    res.json(data);
  } catch (error) {
    logger.error('Error listando empresas:', error);
    res.status(500).json({ error: 'Error al listar empresas' });
  }
});

/**
 * GET /api/empresas/:id
 * Obtener empresa por ID
 */
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('empresas')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({ error: 'Empresa no encontrada' });
    }

    res.json(data);
  } catch (error) {
    logger.error('Error obteniendo empresa:', error);
    res.status(500).json({ error: 'Error al obtener empresa' });
  }
});

/**
 * POST /api/empresas
 * Crear nueva empresa
 */
router.post('/', verifyToken, async (req, res) => {
  try {
    const {
      ruc,
      razon_social,
      nombre_comercial,
      direccion,
      ubigeo,
      telefono,
      email
    } = req.body;

    // Validaciones
    if (!ruc || !razon_social) {
      return res.status(400).json({ error: 'RUC y razón social son requeridos' });
    }

    if (ruc.length !== 11) {
      return res.status(400).json({ error: 'RUC debe tener 11 dígitos' });
    }

    const { data, error } = await supabase
      .from('empresas')
      .insert([{
        ruc,
        razon_social,
        nombre_comercial,
        direccion,
        ubigeo,
        telefono,
        email
      }])
      .select()
      .single();

    if (error) {
      if (error.code === '23505') { // Código de duplicado
        return res.status(400).json({ error: 'La empresa ya existe' });
      }
      throw error;
    }

    logger.info(`Empresa creada: ${razon_social} (${ruc})`);
    res.status(201).json(data);

  } catch (error) {
    logger.error('Error creando empresa:', error);
    res.status(500).json({ error: 'Error al crear empresa' });
  }
});

/**
 * PUT /api/empresas/:id
 * Actualizar empresa
 */
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const {
      razon_social,
      nombre_comercial,
      direccion,
      ubigeo,
      telefono,
      email
    } = req.body;

    const { data, error } = await supabase
      .from('empresas')
      .update({
        razon_social,
        nombre_comercial,
        direccion,
        ubigeo,
        telefono,
        email,
        updated_at: new Date().toISOString()
      })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;

    logger.info(`Empresa actualizada: ${req.params.id}`);
    res.json(data);

  } catch (error) {
    logger.error('Error actualizando empresa:', error);
    res.status(500).json({ error: 'Error al actualizar empresa' });
  }
});

export default router;
