import fs from 'fs';
import path from 'path';
import readline from 'readline';

/**
 * Script para configurar rápidamente el certificado de Llama.pe
 * Te guiará paso a paso para configurar tu certificado .PFX
 */

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function configurarCertificadoLlama() {
  console.log('🎯 CONFIGURACIÓN RÁPIDA - CERTIFICADO LLAMA.PE');
  console.log('==============================================\n');

  try {
    // Verificar que existe el certificado .pfx
    const archivosCert = fs.readdirSync('./certificados').filter(f => 
      f.toLowerCase().endsWith('.pfx') || f.toLowerCase().endsWith('.p12')
    );

    if (archivosCert.length === 0) {
      console.log('❌ No se encontraron archivos .PFX/.P12 en la carpeta certificados/');
      console.log('\n📋 PASOS PARA CONFIGURAR:');
      console.log('1. Descarga tu certificado desde Llama.pe');
      console.log('2. Mueve el archivo .pfx a la carpeta ./certificados/');
      console.log('3. Vuelve a ejecutar este script');
      return;
    }

    console.log('✅ Certificado encontrado:', archivosCert[0]);

    // Renombrar archivo si es necesario
    const archivoActual = archivosCert[0];
    const nombreDeseado = 'certificado-prueba-llama.pfx';
    const rutaActual = `./certificados/${archivoActual}`;
    const rutaDeseada = `./certificados/${nombreDeseado}`;

    if (archivoActual !== nombreDeseado) {
      console.log(`🔄 Renombrando archivo...`);
      fs.renameSync(rutaActual, rutaDeseada);
      console.log(`✅ Archivo renombrado a: ${nombreDeseado}`);
    }

    // Solicitar contraseña
    const password = await new Promise(resolve => {
      rl.question('\n🔐 Ingresa la contraseña que usaste en Llama.pe: ', resolve);
    });

    if (!password || password.trim() === '') {
      console.log('❌ Contraseña requerida');
      return;
    }

    // Actualizar script con la contraseña
    console.log('⚙️  Actualizando configuración...');
    const scriptPath = './generar_xml_firmado_sunat.js';
    let scriptContent = fs.readFileSync(scriptPath, 'utf8');
    
    // Reemplazar contraseña placeholder
    scriptContent = scriptContent.replace(
      /password:\s*'tu_password_aqui'/,
      `password: '${password}'`
    );

    fs.writeFileSync(scriptPath, scriptContent);
    console.log('✅ Contraseña configurada en el script');

    // Verificar configuración
    console.log('\n🔍 Verificando configuración...');
    const { verificarConfiguracion } = await import('./verificar-configuracion.js');
    const configuracionOk = verificarConfiguracion();

    if (configuracionOk) {
      console.log('\n🎉 ¡CONFIGURACIÓN COMPLETADA!');
      console.log('✅ Tu certificado de Llama.pe está configurado correctamente');
      console.log('\n🚀 Para generar XML firmado:');
      console.log('   node generar_xml_firmado_sunat.js');
      
      console.log('\n📧 Para probar conectividad:');
      console.log('   node test-sunat-beta.js');
    }

    rl.close();

  } catch (error) {
    console.error('❌ Error durante la configuración:', error.message);
    rl.close();
  }
}

// Ejecutar configuración
if (import.meta.url === `file://${process.argv[1]}`) {
  configurarCertificadoLlama();
}

export { configurarCertificadoLlama };