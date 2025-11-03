#!/usr/bin/env node

/**
 * 🔧 CONFIGURADOR SUNAT - Cambio entre Beta y Producción
 * 
 * Este script te permite cambiar fácilmente entre:
 * - SUNAT Beta (pruebas)
 * - SUNAT Producción (facturas reales)
 * 
 * Uso:
 * node configurar-sunat.js beta     // Configura para Beta
 * node configurar-sunat.js prod     // Configura para Producción
 */

const fs = require('fs');
const path = require('path');

// 📊 CONFIGURACIONES DISPONIBLES
const CONFIGURACIONES = {
    beta: {
        nombre: 'SUNAT BETA (Pruebas)',
        endpoint: 'https://e-beta.sunat.gob.pe/ol-ti-itcpfegem-beta/billService',
        usuario: '20123456789MODDATOS',
        certificado: 'certificado-prueba-llama.pfx',
        password: '12345678',
        descripcion: 'Para desarrollo y pruebas del sistema'
    },
    produccion: {
        nombre: 'SUNAT PRODUCCIÓN (Facturas Reales)',
        endpoint: 'https://e-factura.sunat.gob.pe/ol-ti-itcpfegem/billService',
        usuario: 'TU_RUC_MODDATOS',  // ⚠️ CAMBIAR POR TU RUC REAL
        certificado: 'certificado-produccion.pfx',  // ⚠️ CAMBIAR POR TU CERTIFICADO
        password: 'tu_password',  // ⚠️ CAMBIAR POR TU PASSWORD REAL
        descripcion: 'Para envío de facturas reales a SUNAT'
    }
};

// 📁 UBICACIONES DE ARCHIVOS
const ARCHIVOS_CONFIG = [
    'backend/config.js',
    'backend/probar-sunat-beta-completo.js',
    'backend/test-endpoint-oficial.js'
];

// 🎨 COLORES PARA CONSOLA
const COLORES = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
    white: '\x1b[37m'
};

// 📝 MOSTRAR AYUDA
function mostrarAyuda() {
    console.log(`
${COLORES.bright}${COLORES.cyan}🔧 CONFIGURADOR SUNAT${COLORES.reset}

${COLORES.yellow}Uso:${COLORES.reset}
  node configurar-sunat.js [beta|prod|status]

${COLORES.yellow}Comandos:${COLORES.reset}
  ${COLORES.green}beta${COLORES.reset}    - Configura para SUNAT Beta (pruebas)
  ${COLORES.green}prod${COLORES.reset}    - Configura para SUNAT Producción (facturas reales)
  ${COLORES.green}status${COLORES.reset}  - Muestra configuración actual

${COLORES.yellow}Ejemplos:${COLORES.reset}
  node configurar-sunat.js beta
  node configurar-sunat.js prod
  node configurar-sunat.js status
`);
}

// 📊 MOSTRAR CONFIGURACIÓN ACTUAL
function mostrarStatus() {
    console.log(`\n${COLORES.bright}${COLORES.cyan}📊 CONFIGURACIÓN ACTUAL${COLORES.reset}`);
    
    const configPath = 'backend/config-sunat.json';
    if (!fs.existsSync(configPath)) {
        console.log(`${COLORES.red}❌ No hay configuración guardada${COLORES.reset}`);
        return;
    }
    
    try {
        const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
        const configActual = CONFIGURACIONES[config.ambiente];
        
        if (configActual) {
            console.log(`\n${COLORES.green}✅ Ambiente: ${configActual.nombre}${COLORES.reset}`);
            console.log(`🌐 Endpoint: ${configActual.endpoint}`);
            console.log(`👤 Usuario: ${configActual.usuario}`);
            console.log(`📜 Certificado: ${configActual.certificado}`);
            console.log(`📝 Descripción: ${configActual.descripcion}`);
        } else {
            console.log(`${COLORES.red}❌ Configuración inválida${COLORES.reset}`);
        }
    } catch (error) {
        console.log(`${COLORES.red}❌ Error leyendo configuración: ${error.message}${COLORES.reset}`);
    }
}

// 🔧 CONFIGURAR AMBIENTE
function configurarAmbiente(ambiente) {
    const config = CONFIGURACIONES[ambiente];
    if (!config) {
        console.log(`${COLORES.red}❌ Ambiente no válido: ${ambiente}${COLORES.reset}`);
        console.log(`${COLORES.yellow}Ambientes disponibles: beta, prod${COLORES.reset}`);
        return false;
    }
    
    console.log(`\n${COLORES.bright}${COLORES.yellow}🔄 Configurando ${config.nombre}...${COLORES.reset}\n`);
    
    // ⚠️ VERIFICAR CONFIGURACIÓN DE PRODUCCIÓN
    if (ambiente === 'prod') {
        const advertencias = [];
        
        if (config.usuario === 'TU_RUC_MODDATOS') {
            advertencias.push('❌ Usuario no configurado - CAMBIAR TU_RUC por tu RUC real');
        }
        
        if (config.certificado === 'certificado-produccion.pfx') {
            advertencias.push('❌ Certificado no configurado - CAMBIAR por tu archivo .pfx real');
        }
        
        if (config.password === 'tu_password') {
            advertencias.push('❌ Password no configurado - CAMBIAR por tu password real');
        }
        
        if (advertencias.length > 0) {
            console.log(`${COLORES.red}⚠️ ADVERTENCIAS DE PRODUCCIÓN:${COLORES.reset}`);
            advertencias.forEach(adv => console.log(`  ${adv}`));
            
            console.log(`\n${COLORES.yellow}📝 Para configurar producción, edita las líneas en este archivo:${COLORES.reset}`);
            console.log(`   ${COLORES.cyan}${__filename}${COLORES.reset}`);
            console.log(`\n${COLORES.red}❌ Configuración cancelada${COLORES.reset}\n`);
            return false;
        }
    }
    
    // 💾 GUARDAR CONFIGURACIÓN
    try {
        const configPath = 'backend/config-sunat.json';
        const datosConfig = {
            ambiente: ambiente,
            timestamp: new Date().toISOString(),
            endpoint: config.endpoint,
            usuario: config.usuario,
            certificado: config.certificado,
            password: config.password
        };
        
        fs.writeFileSync(configPath, JSON.stringify(datosConfig, null, 2));
        
        console.log(`${COLORES.green}✅ Configuración guardada en: ${configPath}${COLORES.reset}`);
        console.log(`\n${COLORES.green}📊 Configuración aplicada:${COLORES.reset}`);
        console.log(`   🌐 Endpoint: ${config.endpoint}`);
        console.log(`   👤 Usuario: ${config.usuario}`);
        console.log(`   📜 Certificado: ${config.certificado}`);
        console.log(`   📝 ${config.descripcion}`);
        
        return true;
        
    } catch (error) {
        console.log(`${COLORES.red}❌ Error guardando configuración: ${error.message}${COLORES.reset}`);
        return false;
    }
}

// 📚 VALIDAR REQUISITOS
function validarRequisitos(ambiente) {
    const config = CONFIGURACIONES[ambiente];
    const errores = [];
    
    // Verificar certificado
    const certPath = `backend/certificados/${config.certificado}`;
    if (!fs.existsSync(certPath)) {
        errores.push(`❌ Certificado no encontrado: ${certPath}`);
    }
    
    // Verificar archivos de configuración
    ARCHIVOS_CONFIG.forEach(archivo => {
        if (!fs.existsSync(archivo)) {
            errores.push(`❌ Archivo no encontrado: ${archivo}`);
        }
    });
    
    if (errores.length > 0) {
        console.log(`${COLORES.red}⚠️ ERRORES ENCONTRADOS:${COLORES.reset}`);
        errores.forEach(error => console.log(`  ${error}`));
        
        console.log(`\n${COLORES.yellow}💡 Asegúrate de tener todos los archivos necesarios${COLORES.reset}\n`);
        return false;
    }
    
    console.log(`${COLORES.green}✅ Todos los requisitos validados${COLORES.reset}\n`);
    return true;
}

// 🚀 FUNCIÓN PRINCIPAL
function main() {
    const argumento = process.argv[2];
    
    if (!argumento || argumento === 'help' || argumento === '--help' || argumento === '-h') {
        mostrarAyuda();
        return;
    }
    
    if (argumento === 'status') {
        mostrarStatus();
        return;
    }
    
    if (argumento === 'beta' || argumento === 'produccion') {
        const ambiente = argumento === 'produccion' ? 'prod' : argumento;
        
        console.log(`${COLORES.bright}${COLORES.magenta}🔧 CONFIGURADOR SUNAT${COLORES.reset}\n`);
        
        // Validar requisitos
        if (!validarRequisitos(ambiente)) {
            process.exit(1);
        }
        
        // Configurar
        const exito = configurarAmbiente(ambiente);
        
        if (exito) {
            console.log(`\n${COLORES.green}${COLORES.bright}🎉 ¡Configuración completada exitosamente!${COLORES.reset}`);
            
            if (ambiente === 'beta') {
                console.log(`\n${COLORES.cyan}💡 Para probar Beta:${COLORES.reset}`);
                console.log(`   node backend/test-endpoint-oficial.js`);
            } else {
                console.log(`\n${COLORES.cyan}💡 Para probar Producción:${COLORES.reset}`);
                console.log(`   node backend/test-endpoint-oficial.js`);
            }
        }
        
        return;
    }
    
    console.log(`${COLORES.red}❌ Comando no válido: ${argumento}${COLORES.reset}\n`);
    mostrarAyuda();
}

// 🎯 EJECUTAR
if (require.main === module) {
    main();
}

module.exports = {
    CONFIGURACIONES,
    configurarAmbiente,
    mostrarStatus
};
