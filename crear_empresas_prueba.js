const axios = require('axios');

async function crearEmpresasPrueba() {
  try {
    console.log('🏢 Creando empresas de prueba...');
    
    // Empresas de prueba con datos realistas
    const empresas = [
      {
        ruc: '20123456789',
        razon_social: 'FEFACIL IA SOLUTIONS S.A.C.',
        nombre_comercial: 'FEFACIL IA',
        direccion: 'Av. Tecnológico 123, San Isidro',
        ubigeo: '150121',
        telefono: '+51 1 234-5678',
        email: 'info@fefacil.com'
      },
      {
        ruc: '20987654321',
        razon_social: 'TECH SOLUTIONS PERU S.A.C.',
        nombre_comercial: 'TechPeru',
        direccion: 'Jr. Las Flores 456, Miraflores',
        ubigeo: '150111',
        telefono: '+51 1 987-6543',
        email: 'contacto@techperu.com'
      },
      {
        ruc: '20234567890',
        razon_social: 'DIGITAL BUSINESS GROUP S.A.C.',
        nombre_comercial: 'DBG',
        direccion: 'Calle Comercio 789, La Victoria',
        ubigeo: '150103',
        telefono: '+51 1 456-7890',
        email: 'ventas@dbg.com'
      }
    ];

    // Crear cada empresa
    for (const empresa of empresas) {
      try {
        const response = await axios.post('http://localhost:4001/api/empresas', empresa, {
          headers: {
            'Content-Type': 'application/json'
          }
        });
        console.log(`✅ Empresa creada: ${empresa.razon_social}`);
        console.log(`   ID: ${response.data.id}`);
        console.log(`   RUC: ${empresa.ruc}\n`);
      } catch (error) {
        if (error.response?.status === 400 && error.response?.data?.error?.includes('ya existe')) {
          console.log(`⚠️  Empresa ya existe: ${empresa.razon_social}\n`);
        } else {
          console.log(`❌ Error creando ${empresa.razon_social}:`, error.response?.data || error.message);
        }
      }
    }

    // Verificar empresas creadas
    console.log('🔍 Verificando empresas registradas...');
    const listaResponse = await axios.get('http://localhost:4001/api/empresas');
    console.log(`📊 Total de empresas: ${listaResponse.data.length}`);
    
    if (listaResponse.data.length > 0) {
      console.log('\n📋 Empresas disponibles:');
      listaResponse.data.forEach((empresa, index) => {
        console.log(`${index + 1}. ${empresa.razon_social} (RUC: ${empresa.ruc})`);
      });
    }

  } catch (error) {
    console.error('❌ Error general:', error.message);
  }
}

crearEmpresasPrueba();
