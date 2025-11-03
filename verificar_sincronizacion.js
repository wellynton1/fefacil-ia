#!/usr/bin/env node
/**
 * Script para verificar y sincronizar empresas en Supabase
 * Usar cuando el backend de producción esté sincronizado
 */

const axios = require('axios');

// CONFIGURACIÓN
const LOCAL_URL = 'http://localhost:4001/api';
const RAILWAY_URL = 'https://fefacil-backend-production.up.railway.app/api'; // Ajustar según tu URL

async function verificarSincronizacion() {
  console.log('🔄 Verificando sincronización de empresas...\n');

  try {
    // Verificar backend local
    console.log('1️⃣ Backend Local (localhost:4001)');
    const localResponse = await axios.get(`${LOCAL_URL}/empresas`);
    console.log(`   ✅ Status: ${localResponse.status}`);
    console.log(`   📊 Empresas: ${localResponse.data.length}`);
    
    // Mostrar empresas locales
    localResponse.data.forEach((empresa, index) => {
      console.log(`   ${index + 1}. ${empresa.razon_social} (${empresa.ruc})`);
    });

    // Verificar backend de Railway
    console.log('\n2️⃣ Backend Railway (Producción)');
    try {
      const railwayResponse = await axios.get(`${RAILWAY_URL}/empresas`);
      console.log(`   ✅ Status: ${railwayResponse.status}`);
      console.log(`   📊 Empresas: ${railwayResponse.data.length}`);
      
      // Mostrar empresas en producción
      railwayResponse.data.forEach((empresa, index) => {
        console.log(`   ${index + 1}. ${empresa.razon_social} (${empresa.ruc})`);
      });

      // Comparar
      if (localResponse.data.length === railwayResponse.data.length) {
        console.log('\n✅ SINCRONIZACIÓN: Los backends tienen la misma cantidad de empresas');
      } else {
        console.log('\n⚠️  DESINCORNIZACIÓN: Los backends tienen diferentes cantidades');
      }

    } catch (error) {
      console.log(`   ❌ Error accediendo a Railway: ${error.message}`);
      console.log('   💡 El backend de Railway podría no estar actualizado');
    }

  } catch (error) {
    console.log(`❌ Error verificando backend local: ${error.message}`);
  }
}

async function forzarSincronizacion() {
  console.log('🔄 Forzando sincronización...\n');
  console.log('⚠️  IMPORTANTE: Asegúrate de que el backend de Railway esté actualizado');
  console.log('📝 Pasos para actualizar Railway:');
  console.log('   1. git push origin main');
  console.log('   2. Esperar a que Railway redepliegue');
  console.log('   3. Ejecutar nuevamente este script');
}

// Exportar funciones
if (require.main === module) {
  const comando = process.argv[2];
  
  if (comando === 'sync') {
    forzarSincronizacion();
  } else {
    verificarSincronizacion();
  }
}

module.exports = { verificarSincronizacion, forzarSincronizacion };