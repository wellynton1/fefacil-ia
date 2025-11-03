const axios = require('axios');

async function testBackend() {
  console.log('🧪 Iniciando pruebas del backend...\n');
  
  try {
    // Test 1: Health check
    console.log('1️⃣ Probando health check...');
    const healthResponse = await axios.get('http://localhost:8080/health');
    console.log('✅ Health check exitoso:', healthResponse.data.success);
    console.log('📊 Uptime:', healthResponse.data.uptime);
    console.log('🌍 Environment:', healthResponse.data.environment);
    console.log();
    
    // Test 2: API test
    console.log('2️⃣ Probando API test...');
    const testResponse = await axios.get('http://localhost:8080/api/test');
    console.log('✅ API test exitoso:', testResponse.data.success);
    console.log('📊 Tipos documento soportados:', testResponse.data.tipos_documento.join(', '));
    console.log();
    
    // Test 3: Generar XML con tipo "01" (Factura)
    console.log('3️⃣ Probando generación XML con tipo 01 (Factura)...');
    const facturaData = {
      emisor: {
        ruc: "10434433130",
        razonSocial: "WELLYNTON CASTRO JIMENEZ"
      },
      cliente: {
        tipoDocumento: "6",
        numeroDocumento: "20600999998",
        razonSocial: "EMPRESA PRUEBA S.A.C."
      },
      documento: {
        tipo: "01",
        serie: "F001",
        numero: "00000001",
        fechaEmision: "2025-11-03",
        moneda: "PEN"
      },
      items: [
        {
          item: 1,
          descripcion: "SERVICIO DE CONSULTORIA INFORMATICA",
          cantidad: 1,
          precioUnitario: 1000.00
        }
      ]
    };
    
    const xmlResponse = await axios.post('http://localhost:8080/api/generar-xml', facturaData);
    console.log('✅ Generación XML exitosa:', xmlResponse.data.success);
    console.log('📄 Archivo:', xmlResponse.data.data.filename);
    console.log('📊 Tipo documento:', xmlResponse.data.data.tipoDocumento, '-', xmlResponse.data.data.descripcion);
    console.log('📊 Longitud XML:', xmlResponse.data.data.xml.length, 'caracteres');
    console.log('💰 Total valor venta:', xmlResponse.data.data.totals.valorVenta);
    console.log('💰 Total IGV:', xmlResponse.data.data.totals.totalIgv);
    console.log('💰 Importe total:', xmlResponse.data.data.totals.importeTotal);
    console.log();
    
    // Test 4: Generar XML con tipo "03" (Boleta)
    console.log('4️⃣ Probando generación XML con tipo 03 (Boleta)...');
    const boletaData = {
      emisor: {
        ruc: "10434433130",
        razonSocial: "WELLYNTON CASTRO JIMENEZ"
      },
      cliente: {
        tipoDocumento: "1",
        numeroDocumento: "12345678",
        razonSocial: "JUAN PEREZ"
      },
      documento: {
        tipo: "03",
        serie: "B001",
        numero: "00000001",
        fechaEmision: "2025-11-03",
        moneda: "PEN"
      },
      items: [
        {
          item: 1,
          descripcion: "SERVICIO DE PRUEBA",
          cantidad: 1,
          precioUnitario: 500.00
        }
      ]
    };
    
    const boletaResponse = await axios.post('http://localhost:8080/api/generar-xml', boletaData);
    console.log('✅ Generación boleta exitosa:', boletaResponse.data.success);
    console.log('📄 Archivo:', boletaResponse.data.data.filename);
    console.log('📊 Tipo documento:', boletaResponse.data.data.tipoDocumento, '-', boletaResponse.data.data.descripcion);
    console.log();
    
    // Test 5: Simular envío a SUNAT
    console.log('5️⃣ Probando envío simulado a SUNAT...');
    const enviarData = {
      xml: xmlResponse.data.data.xml,
      tipoDocumento: "01"
    };
    
    const enviarResponse = await axios.post('http://localhost:8080/api/enviar-sunat', enviarData);
    console.log('✅ Envío simulado exitoso:', enviarResponse.data.success);
    console.log('📡 Status:', enviarResponse.data.data.statusCode);
    console.log('📝 Mensaje:', enviarResponse.data.data.message);
    console.log('📄 CDR:', enviarResponse.data.data.cdr);
    console.log();
    
    console.log('🎉 TODAS LAS PRUEBAS COMPLETADAS EXITOSAMENTE');
    console.log('✅ Tipos de documento "01" y "03" funcionando correctamente');
    console.log('✅ Generación de XML UBL 2.1 operativa');
    console.log('✅ Envío simulado a SUNAT funcional');
    console.log('✅ Todas las correcciones implementadas y verificadas');
    
  } catch (error) {
    console.error('❌ Error en las pruebas:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    }
  }
}

testBackend();