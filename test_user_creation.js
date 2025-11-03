const axios = require('axios');

const BACKEND_URL = 'http://localhost:4001/api';

async function testUserRegistration() {
  console.log('🧪 Probando creación de usuario...\n');

  try {
    // Datos que el frontend envía (formato correcto)
    const userData = {
      email: 'test@fefacil.com',
      password: 'TestPassword123!',
      nombre_completo: 'Juan Pérez García',
      empresa_id: 'test-empresa-123'
    };

    console.log('📤 Enviando datos:', JSON.stringify(userData, null, 2));

    const response = await axios.post(`${BACKEND_URL}/auth/register`, userData, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });

    console.log('\n✅ REGISTRO EXITOSO:');
    console.log('Status:', response.status);
    console.log('Response:', JSON.stringify(response.data, null, 2));

    return response.data;

  } catch (error) {
    console.log('\n❌ ERROR EN REGISTRO:');
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Error:', error.response.data);
    } else if (error.request) {
      console.log('No response received:', error.message);
    } else {
      console.log('Error:', error.message);
    }
    throw error;
  }
}

async function testLogin(userData) {
  console.log('\n🧪 Probando login...\n');

  try {
    const loginData = {
      email: userData.email,
      password: userData.password
    };

    console.log('📤 Enviando datos de login:', JSON.stringify(loginData, null, 2));

    const response = await axios.post(`${BACKEND_URL}/auth/login`, loginData, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });

    console.log('\n✅ LOGIN EXITOSO:');
    console.log('Status:', response.status);
    console.log('Response:', JSON.stringify(response.data, null, 2));

    return response.data;

  } catch (error) {
    console.log('\n❌ ERROR EN LOGIN:');
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Error:', error.response.data);
    } else if (error.request) {
      console.log('No response received:', error.message);
    } else {
      console.log('Error:', error.message);
    }
    throw error;
  }
}

// Ejecutar pruebas
async function main() {
  try {
    console.log('🚀 Iniciando pruebas de creación de usuarios...\n');

    // Test 1: Registro
    const registerResult = await testUserRegistration();
    
    // Test 2: Login (solo si el registro fue exitoso)
    if (registerResult.success) {
      await testLogin(registerResult);
    }

    console.log('\n🎉 TODAS LAS PRUEBAS COMPLETADAS EXITOSAMENTE');
    console.log('✅ El sistema de creación de usuarios está funcionando correctamente');

  } catch (error) {
    console.log('\n💥 PRUEBAS FALLARON');
    console.log('❌ Revisar los errores arriba para más detalles');
  }
}

main();
