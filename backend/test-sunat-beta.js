import fs from 'fs';

/**
 * Prueba rápida de conectividad con SUNAT Beta
 * NO requiere certificado - solo verifica la conexión
 */

async function testConexionSunatBeta() {
  console.log('🌐 PROBANDO CONECTIVIDAD CON SUNAT BETA');
  console.log('=======================================\n');

  try {
    // Generar XML simple sin firma
    const datosFactura = {
      serie: 'F001',
      correlativo: '00015',
      fechaEmision: '2025-11-03',
      horaEmision: '12:30:00',
      emisor: {
        ruc: '20123456789',
        razonSocial: 'EMPRESA DE PRUEBA SUNAT',
        direccion: 'AV. PRUEBA 123',
        distrito: 'LIMA',
        provincia: 'LIMA',
        departamento: 'LIMA'
      },
      cliente: {
        tipoDocumento: '6',
        numeroDocumento: '20600612345',
        razonSocial: 'CLIENTE DE PRUEBA',
        direccion: 'AV. CLIENTE 456'
      },
      items: [
        {
          codigo: 'P001',
          descripcion: 'Producto de prueba',
          cantidad: 1,
          valorUnitario: 1000,
          precioUnitario: 1000,
          igv: 180
        }
      ],
      totales: {
        valorVenta: 1000,
        totalIgv: 180,
        importeTotal: 1180
      }
    };

    // Importar generador XML
    const { generarFacturaXML } = await import('./src/services/generadorXML.js');
    const xmlSinFirma = generarFacturaXML(datosFactura);
    
    // Guardar XML temporal
    const xmlTemp = 'temp-sin-firma.xml';
    fs.writeFileSync(xmlTemp, xmlSinFirma);
    console.log('✅ XML temporal generado:', xmlTemp);

    // Crear ZIP temporal sin firma (esto debería fallar en SUNAT pero confirma conectividad)
    const { execSync } = await import('child_process');
    
    try {
      execSync(`zip temp-sin-firma.zip ${xmlTemp}`, { stdio: 'pipe' });
      console.log('✅ ZIP temporal creado: temp-sin-firma.zip');
    } catch (zipError) {
      console.log('⚠️  Error al crear ZIP:', zipError.message);
    }

    // Simular SOAP request (esto fallará pero confirma que llegamos al endpoint)
    const soapEnvelope = `
      <soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
        <soap:Body>
          <ns2:sendBill xmlns:ns2="http://service.sunat.gob.pe">
            <fileName>temp-sin-firma.zip</fileName>
            <fileContent>${fs.readFileSync('temp-sin-firma.zip', 'base64')}</fileContent>
          </ns2:sendBill>
        </soap:Body>
      </soap:Envelope>
    `;

    console.log('📤 Enviando solicitud SOAP a SUNAT Beta...');
    console.log('URL: https://e-beta.sunat.gob.pe/ol-ti-itcpfegem-beta/billService');
    console.log('Usuario: 20123456789MODDATOS');
    console.log('Contraseña: MODDATOS');

    // Intentar conexión
    const endpoint = 'https://e-beta.sunat.gob.pe/ol-ti-itcpfegem-beta/billService';
    
    try {
      const https = await import('https');
      const http = await import('http');
      
      const url = new URL(endpoint);
      const requestModule = url.protocol === 'https:' ? https : http;
      
      const options = {
        method: 'POST',
        headers: {
          'Content-Type': 'text/xml; charset=utf-8',
          'SOAPAction': '',
          'Authorization': 'Basic ' + Buffer.from('20123456789MODDATOS:MODDATOS').toString('base64')
        }
      };

      console.log('🔌 Conectando a SUNAT Beta...');
      
      return new Promise((resolve, reject) => {
        const req = requestModule.request(endpoint, options, (res) => {
          console.log(`📥 Respuesta HTTP ${res.statusCode}: ${res.statusMessage}`);
          
          let responseBody = '';
          res.on('data', (chunk) => {
            responseBody += chunk;
          });
          
          res.on('end', () => {
            console.log('✅ Conexión exitosa con SUNAT Beta');
            console.log('📄 Respuesta recibida:', responseBody.substring(0, 500) + '...');
            
            // Limpiar archivos temporales
            cleanup();
            resolve(true);
          });
        });

        req.on('error', (error) => {
          console.log('❌ Error de conexión:', error.message);
          cleanup();
          reject(error);
        });

        req.write(soapEnvelope);
        req.end();
      });

    } catch (connectionError) {
      console.log('❌ Error al conectar con SUNAT Beta:', connectionError.message);
      cleanup();
      throw connectionError;
    }

  } catch (error) {
    console.error('❌ Error en prueba de conectividad:', error.message);
    cleanup();
    return false;
  }

  function cleanup() {
    // Limpiar archivos temporales
    const archivosTemp = ['temp-sin-firma.xml', 'temp-sin-firma.zip'];
    archivosTemp.forEach(archivo => {
      try {
        fs.unlinkSync(archivo);
      } catch (e) {
        // Ignorar errores de limpieza
      }
    });
    console.log('🧹 Archivos temporales limpiados');
  }
}

// Ejecutar prueba
if (import.meta.url === `file://${process.argv[1]}`) {
  testConexionSunatBeta()
    .then((success) => {
      if (success) {
        console.log('\n🎉 ¡Conexión con SUNAT Beta exitosa!');
        console.log('✅ Ahora puedes configurar tu certificado de prueba y generar XML firmado');
      } else {
        console.log('\n❌ Error en la conexión con SUNAT Beta');
      }
      process.exit(success ? 0 : 1);
    })
    .catch((error) => {
      console.error('\n❌ Error fatal:', error.message);
      process.exit(1);
    });
}

export { testConexionSunatBeta };