import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import logger from './utils/logger.js';
import { verificarConfiguracion, mostrarResumenConfiguracion } from './utils/configValidator.js';

// Importar controladores
import authRoutes from './controllers/authController.js';
import empresasRoutes from './controllers/empresasController.js';
import documentosRoutes from './controllers/documentosController.js';
import contabilidadRoutes from './controllers/contabilidadController.js';
import iaRoutes from './controllers/iaController.js';
import correlativosRoutes from './controllers/correlativosController.js';

// Cargar variables de entorno
dotenv.config();

// Verificar configuración al inicio
const configResult = verificarConfiguracion();
if (!configResult.valido) {
  logger.error('❌ El sistema no puede iniciarse debido a errores de configuración');
  process.exit(1);
}

// Mostrar resumen de configuración
mostrarResumenConfiguracion();

const app = express();
const PORT = process.env.PORT || 4000;

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Logging de requests
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('user-agent')
  });
  next();
});

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/empresas', empresasRoutes);
app.use('/api/documentos', documentosRoutes);
app.use('/api/contabilidad', contabilidadRoutes);
app.use('/api/ia', iaRoutes);
app.use('/api/correlatives', correlativosRoutes);

// Ruta de health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Manejo de errores global
app.use((err, req, res, next) => {
  logger.error('Error no manejado:', {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method
  });

  res.status(err.status || 500).json({
    error: err.message || 'Error interno del servidor',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  logger.info(`🚀 FEFACIL IA Backend iniciado en puerto ${PORT}`);
  logger.info(`🌐 Ambiente: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`📡 SUNAT: ${process.env.SUNAT_AMBIENTE || 'beta'}`);
});

export default app;
