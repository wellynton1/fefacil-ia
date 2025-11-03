import { createClient } from '@supabase/supabase-js';
import logger from '../utils/logger.js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

/**
 * Middleware de autenticación
 * Verifica el token JWT de Supabase en el header Authorization
 */
export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'No se proporcionó token de autenticación'
      });
    }

    const token = authHeader.substring(7);

    // Verificar token con Supabase
    const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);

    if (error || !user) {
      logger.warn(`Token inválido: ${error?.message}`);
      return res.status(401).json({
        success: false,
        error: 'Token inválido o expirado'
      });
    }

    // Agregar usuario al request
    req.user = user;
    req.userId = user.id;

    next();
  } catch (error) {
    logger.error(`Error en autenticación: ${error.message}`);
    return res.status(500).json({
      success: false,
      error: 'Error al verificar autenticación'
    });
  }
}

/**
 * Middleware opcional de autenticación
 * Agrega el usuario si existe, pero permite continuar sin autenticación
 */
export async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const { data: { user } } = await supabaseAdmin.auth.getUser(token);
      
      if (user) {
        req.user = user;
        req.userId = user.id;
      }
    }
    
    next();
  } catch (error) {
    // En caso de error, continuar sin usuario
    next();
  }
}

export default { requireAuth, optionalAuth };

// Alias para compatibilidad
export const verifyToken = requireAuth;
