const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 8080;

app.use(cors());
app.use(express.json());

// Configuración simplificada
const TIPOS_DOCUMENTO_VALIDOS = {
  '01': 'Factura de Venta',
  '03': 'Boleta de Venta'
};

// Función de validación
function validarDatos(datos) {
  const errores = [];
  if (!datos.documento || !datos.documento.tipo) {
    errores.push('Tipo de documento requerido');
  } else if (!TIPOS_DOCUMENTO_VALIDOS[datos.documento.tipo.toString()]) {
    errores.push(`Tipo ${datos.documento.tipo} no válido. Válidos: 01, 03`);
  }
  return errores;
}

// Función de generación XML
function generarXML(datos) {
  const xml = `<?xml version="1.0"?>
<Invoice>
  <ID>${datos.documento.serie}-${datos.documento.numero}</ID>
  <InvoiceTypeCode>${datos.documento.tipo}</InvoiceTypeCode>
  <IssueDate>${datos.documento.fechaEmision || new Date().toISOString().split('T')[0]}</IssueDate>
  <CustomerParty>
    <Name>${datos.cliente.razonSocial}</Name>
  </CustomerParty>
  <Item>
    <Description>${datos.items[0].descripcion}</Description>
    <Quantity>${datos.items[0].cantidad}</Quantity>
    <Price>${datos.items[0].precioUnitario}</Price>
  </Item>
  <LegalMonetaryTotal>
    <LineExtensionAmount>${datos.items[0].precioUnitario * datos.items[0].cantidad}</LineExtensionAmount>
    <PayableAmount>${datos.items[0].precioUnitario * datos.items[0].cantidad * 1.18}</PayableAmount>
  </LegalMonetaryTotal>
</Invoice>`;
  return xml;
}

// Endpoints
app.get('/', (req, res) => {
  res.json({ message: 'Backend funcionando - Tipos válidos: 01, 03' });
});

app.get('/health', (req, res) => {
  res.json({ success: true, timestamp: new Date().toISOString() });
});

app.post('/api/generar-xml', (req, res) => {
  try {
    const datos = req.body;
    const errores = validarDatos(datos);
    
    if (errores.length > 0) {
      return res.status(400).json({
        success: false,
        error: errores.join(', ')
      });
    }
    
    const xml = generarXML(datos);
    res.json({
      success: true,
      data: {
        xml: xml,
        tipoDocumento: datos.documento.tipo,
        descripcion: TIPOS_DOCUMENTO_VALIDOS[datos.documento.tipo.toString()]
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Iniciar servidor
try {
  const server = app.listen(PORT, () => {
    console.log(`✅ Backend iniciado en puerto ${PORT}`);
    console.log(`✅ Tipos documento válidos: ${Object.keys(TIPOS_DOCUMENTO_VALIDOS).join(', ')}`);
    console.log('✅ Listo para pruebas\n');
  });
  
  // Test automático al inicio
  setTimeout(() => {
    console.log('🧪 Ejecutando test automático...');
    
    const testData = {
      documento: {
        tipo: '01',
        serie: 'F001',
        numero: '00000001',
        fechaEmision: '2025-11-03'
      },
      cliente: {
        razonSocial: 'EMPRESA PRUEBA'
      },
      items: [
        {
          descripcion: 'SERVICIO TEST',
          cantidad: 1,
          precioUnitario: 1000.00
        }
      ]
    };
    
    const errores = validarDatos(testData);
    if (errores.length === 0) {
      const xml = generarXML(testData);
      console.log('✅ Test PASSED: Tipo 01 (Factura) aceptado y XML generado');
      console.log(`📄 Longitud XML: ${xml.length} caracteres`);
      console.log('✅ CORRECCIÓN VERIFICADA: Error de tipos de documento solucionado');
    } else {
      console.log('❌ Test FAILED:', errores.join(', '));
    }
  }, 1000);
  
} catch (error) {
  console.error('❌ Error iniciando servidor:', error.message);
}