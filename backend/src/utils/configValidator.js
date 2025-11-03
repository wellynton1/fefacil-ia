import fs from 'fs';
import path from 'path';
import logger from '../utils/logger.js';

/**
 * Verifica que todas las configuraciones necesarias estén presentes
 */
export function verificarConfiguracion() {
  const errores = [];
  const advertencias = [];

  logger.info('🔍 Verificando configuración del sistema...');

  // 1. Variables de entorno requeridas
  const varsRequeridas = [
    'SUPABASE_URL',
    'SUPABASE_SERVICE_ROLE_KEY',
    'SUNAT_RUC',
    'SUNAT_USUARIO_SOL',
    'SUNAT_CLAVE_SOL',
    'JWT_SECRET'
  ];

  varsRequeridas.forEach(varName => {
    if (!process.env[varName]) {
      errores.push(`Variable de entorno faltante: ${varName}`);
    }
  });

  // 2. Variables opcionales (IA)
  if (!process.env.IA_PROVIDER || !process.env.IA_API_KEY) {
    advertencias.push('Módulo IA no configurado (IA_PROVIDER, IA_API_KEY). El asistente estará deshabilitado.');
  }

  // 3. Verificar certificados digitales
  const certPath = process.env.SUNAT_CERT_PATH || './certificados/certificado.pem';
  const keyPath = process.env.SUNAT_CERT_KEY_PATH || './certificados/clave_privada.pem';

  if (!fs.existsSync(certPath)) {
    advertencias.push(`Certificado digital no encontrado: ${certPath}. Se usará certificado de prueba.`);
  }

  if (!fs.existsSync(keyPath)) {
    advertencias.push(`Clave privada no encontrada: ${keyPath}. Se usará clave de prueba.`);
  }

  // 4. Verificar directorios necesarios
  const directorios = ['logs', 'output', 'output/xml', 'output/zip', 'output/cdr', 'certificados'];
  
  directorios.forEach(dir => {
    const dirPath = path.join(process.cwd(), dir);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
      logger.info(`✅ Directorio creado: ${dir}`);
    }
  });

  // 5. Verificar conexión con Supabase
  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    logger.info('✅ Credenciales de Supabase configuradas');
  }

  // 6. Verificar ambiente SUNAT
  const ambiente = process.env.SUNAT_AMBIENTE || 'beta';
  logger.info(`✅ Ambiente SUNAT: ${ambiente.toUpperCase()}`);

  // Mostrar resultados
  if (errores.length > 0) {
    logger.error('❌ ERRORES CRÍTICOS DE CONFIGURACIÓN:');
    errores.forEach(error => logger.error(`   - ${error}`));
    return { valido: false, errores, advertencias };
  }

  if (advertencias.length > 0) {
    logger.warn('⚠️  ADVERTENCIAS:');
    advertencias.forEach(adv => logger.warn(`   - ${adv}`));
  }

  logger.info('✅ Verificación de configuración completada exitosamente');
  
  return { valido: true, errores: [], advertencias };
}

/**
 * Muestra resumen de configuración
 */
export function mostrarResumenConfiguracion() {
  logger.info('\n📋 RESUMEN DE CONFIGURACIÓN FEFACIL IA');
  logger.info('=====================================');
  logger.info(`Ambiente SUNAT: ${process.env.SUNAT_AMBIENTE || 'beta'}`);
  logger.info(`RUC Emisor: ${process.env.SUNAT_RUC || 'NO CONFIGURADO'}`);
  logger.info(`Usuario SOL: ${process.env.SUNAT_USUARIO_SOL || 'NO CONFIGURADO'}`);
  logger.info(`Puerto: ${process.env.PORT || 4000}`);
  logger.info(`Proveedor IA: ${process.env.IA_PROVIDER || 'NO CONFIGURADO'}`);
  logger.info(`Modelo IA: ${process.env.IA_MODEL || 'NO CONFIGURADO'}`);
  logger.info('=====================================\n');
}

export default { verificarConfiguracion, mostrarResumenConfiguracion };
