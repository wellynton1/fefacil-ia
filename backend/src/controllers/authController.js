import express from 'express';
import supabase from '../config/supabase.js';
import logger from '../utils/logger.js';

const router = express.Router();

/**
 * POST /api/auth/register - Registro de usuario
 */
router.post('/register', async (req, res) => {
  try {
    const { email, password, nombre_completo, empresa_id } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email y contraseña son requeridos'
      });
    }

    // Dividir nombre_completo en nombre y apellido
    const nombres = (nombre_completo || '').split(' ');
    const nombre = nombres[0] || '';
    const apellido = nombres.slice(1).join(' ') || '';

    // Crear usuario en Supabase Auth
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        nombre,
        apellido,
        nombre_completo: nombre_completo || '',
        empresa_id: empresa_id || null
      }
    });

    if (error) {
      logger.error(`Error al registrar usuario: ${error.message}`);
      return res.status(400).json({
        success: false,
        error: error.message
      });
    }

    logger.info(`Usuario registrado: ${email}`);

    // Crear respuesta compatible con frontend
    res.json({
      success: true,
      token: data.session?.access_token || '',
      user: {
        id: data.user.id,
        email: data.user.email,
        nombre_completo: nombre_completo || '',
        empresa_id: empresa_id || null
      }
    });

  } catch (error) {
    logger.error(`Error en registro: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Error al registrar usuario'
    });
  }
});

/**
 * POST /api/auth/login - Inicio de sesión
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email y contraseña son requeridos'
      });
    }

    // Autenticar con Supabase
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      logger.warn(`Intento fallido de login: ${email}`);
      return res.status(401).json({
        success: false,
        error: 'Credenciales inválidas'
      });
    }

    logger.info(`Usuario autenticado: ${email}`);

    // Crear respuesta compatible con frontend
    res.json({
      success: true,
      token: data.session?.access_token || '',
      user: {
        id: data.user.id,
        email: data.user.email,
        nombre_completo: data.user.user_metadata?.nombre_completo || 
                        `${data.user.user_metadata?.nombre || ''} ${data.user.user_metadata?.apellido || ''}`.trim(),
        empresa_id: data.user.user_metadata?.empresa_id || null
      }
    });

  } catch (error) {
    logger.error(`Error en login: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Error al iniciar sesión'
    });
  }
});

/**
 * POST /api/auth/logout - Cerrar sesión
 */
router.post('/logout', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      await supabase.auth.admin.signOut(token);
    }

    res.json({
      success: true,
      message: 'Sesión cerrada exitosamente'
    });

  } catch (error) {
    logger.error(`Error en logout: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Error al cerrar sesión'
    });
  }
});

/**
 * GET /api/auth/me - Obtener usuario actual
 */
router.get('/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'No autenticado'
      });
    }

    const token = authHeader.substring(7);
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({
        success: false,
        error: 'Token inválido'
      });
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        nombre_completo: user.user_metadata?.nombre_completo || 
                        `${user.user_metadata?.nombre || ''} ${user.user_metadata?.apellido || ''}`.trim(),
        empresa_id: user.user_metadata?.empresa_id || null
      }
    });

  } catch (error) {
    logger.error(`Error al obtener usuario: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Error al obtener información del usuario'
    });
  }
});

export default router;
