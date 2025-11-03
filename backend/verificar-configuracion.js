import fs from 'fs';
import path from 'path';

/**
 * Script de verificación para certificados de SUNAT Beta
 * Ejecuta este script ANTES de generar XML para verificar que todo esté configurado
 */

function verificarConfiguracion() {
  console.log('🔍 VERIFICANDO CONFIGURACIÓN DE CERTIFICADO SUNAT BETA');
  console.log('====================================================\n');

  const errores = [];
  const advertencias = [];

  // Verificar certificado .PFX de Llama.pe
  const rutaCertificado = './certificados/certificado-prueba-llama.pfx';
  if (fs.existsSync(rutaCertificado)) {
    console.log('✅ Certificado .PFX (Llama.pe) encontrado:', rutaCertificado);
    
    // Verificar tamaño del archivo
    const stats = fs.statSync(rutaCertificado);
    if (stats.size < 1000) {
      errores.push('El archivo de certificado parece estar vacío o corrupto');
    } else {
      console.log(`✅ Tamaño del certificado: ${stats.size} bytes`);
    }
  } else {
    errores.push(`❌ Certificado .PFX (Llama.pe) no encontrado: ${rutaCertificado}`);
    console.log('💡 Renombra tu archivo de Llama.pe a: certificado-prueba-llama.pfx');
  }

  // Verificar que la contraseña esté configurada
  const scriptPath = './generar_xml_firmado_sunat.js';
  if (fs.existsSync(scriptPath)) {
    const scriptContent = fs.readFileSync(scriptPath, 'utf8');
    
    if (scriptContent.includes('tu_password_aqui')) {
      errores.push('❌ Contraseña no configurada en el script');
      console.log('💡 Abre generar_xml_firmado_sunat.js y cambia CONFIG_CERTIFICADO.password');
    } else {
      console.log('✅ Contraseña configurada en el script');
    }
  } else {
    errores.push('❌ Script principal no encontrado');
  }

  // Verificar dependencias
  try {
    const packageJson = JSON.parse(fs.readFileSync('./package.json', 'utf8'));
    const dependenciasRequeridas = ['xmlbuilder2', 'node-forge'];
    
    for (const dep of dependenciasRequeridas) {
      if (packageJson.dependencies && packageJson.dependencies[dep]) {
        console.log(`✅ Dependencia instalada: ${dep}`);
      } else {
        errores.push(`❌ Dependencia faltante: ${dep}`);
      }
    }
  } catch (e) {
    errores.push('❌ No se pudo leer package.json');
  }

  // Verificar servicios
  const servicios = ['./src/services/generadorXML.js', './src/services/firmaDigital.js'];
  for (const servicio of servicios) {
    if (fs.existsSync(servicio)) {
      console.log(`✅ Servicio encontrado: ${servicio}`);
    } else {
      errores.push(`❌ Servicio faltante: ${servicio}`);
    }
  }

  // Resumen
  console.log('\n📋 RESUMEN DE VERIFICACIÓN');
  console.log('===========================');
  
  if (errores.length === 0) {
    console.log('🎉 ¡Todo configurado correctamente!');
    console.log('✅ Puedes ejecutar: node generar_xml_firmado_sunat.js');
  } else {
    console.log('⚠️  Se encontraron problemas:');
    errores.forEach(error => console.log(error));
  }

  if (advertencias.length > 0) {
    console.log('\n⚠️  ADVERTENCIAS:');
    advertencias.forEach(advertencia => console.log(advertencia));
  }

  return errores.length === 0;
}

// Ejecutar verificación
if (import.meta.url === `file://${process.argv[1]}`) {
  const todoOk = verificarConfiguracion();
  process.exit(todoOk ? 0 : 1);
}

export { verificarConfiguracion };