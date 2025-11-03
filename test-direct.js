const http = require('http');

async function testDirect() {
  console.log('🧪 Test directo del backend...\n');
  
  // Test 1: Simple ping
  const options = {
    hostname: 'localhost',
    port: 8080,
    path: '/health',
    method: 'GET',
    timeout: 5000
  };
  
  const req = http.request(options, (res) => {
    let data = '';
    
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      console.log('✅ Health check response:');
      console.log('Status:', res.statusCode);
      console.log('Data:', data);
      console.log();
      
      // Test 2: Generar XML
      const xmlOptions = {
        hostname: 'localhost',
        port: 8080,
        path: '/api/generar-xml',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      };
      
      const facturaData = JSON.stringify({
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
      });
      
      const xmlReq = http.request(xmlOptions, (xmlRes) => {
        let xmlData = '';
        
        xmlRes.on('data', (chunk) => {
          xmlData += chunk;
        });
        
        xmlRes.on('end', () => {
          console.log('✅ XML generation response:');
          console.log('Status:', xmlRes.statusCode);
          
          try {
            const parsed = JSON.parse(xmlData);
            console.log('Success:', parsed.success);
            if (parsed.success) {
              console.log('✅ CORRECCIÓN EXITOSA: Tipo documento 01 (Factura) aceptado');
              console.log('📄 Archivo:', parsed.data.filename);
              console.log('📊 Descripción:', parsed.data.descripcion);
              console.log('💰 Total:', parsed.data.totals.importeTotal);
            } else {
              console.log('❌ Error:', parsed.error, '-', parsed.message);
            }
          } catch (e) {
            console.log('❌ Error parsing JSON:', e.message);
            console.log('Raw data:', xmlData);
          }
        });
      });
      
      xmlReq.on('error', (error) => {
        console.log('❌ XML request error:', error.message);
      });
      
      xmlReq.write(facturaData);
      xmlReq.end();
    });
  });
  
  req.on('error', (error) => {
    console.log('❌ Request error:', error.message);
  });
  
  req.on('timeout', () => {
    console.log('❌ Request timeout');
    req.destroy();
  });
  
  req.end();
}

testDirect();