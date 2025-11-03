const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Configuración SUNAT
const SUNAT_CONFIG = {
  RUC: process.env.SUNAT_RUC || '10434433130',
  USUARIO: process.env.SUNAT_USUARIO || 'WELLYNTO',
  PASSWORD: process.env.SUNAT_PASSWORD || 'Guillermo123',
  ENVIRONMENT: process.env.NODE_ENV === 'production' ? 'production' : 'beta'
};

// Tipos de documento válidos para SUNAT
const TIPOS_DOCUMENTO_VALIDOS = {
  '01': 'Factura de Venta',
  '03': 'Boleta de Venta', 
  '07': 'Nota de Crédito',
  '08': 'Nota de Débito',
  '12': 'Ticket de Salida'
};

console.log('🚀 FEFACIL IA Backend - Sistema de Facturación Electrónica (Simplificado)');
console.log('📋 Configuración SUNAT:', {
  RUC: SUNAT_CONFIG.RUC,
  USUARIO: SUNAT_CONFIG.USUARIO,
  ENVIRONMENT: SUNAT_CONFIG.ENVIRONMENT
});

// Funciones auxiliares
function calcularIGV(precio, porcentaje = 18) {
  return Math.round((precio * porcentaje / 100) * 100) / 100;
}

function formatearNumero(numero, longitud = 8) {
  return numero.toString().padStart(longitud, '0');
}

// Validación de datos de factura
function validarDatosFactura(datos) {
  const errores = [];
  
  if (!datos || typeof datos !== 'object') {
    errores.push('Datos de factura requeridos');
    return errores;
  }
  
  if (!datos.emisor || !datos.emisor.ruc) {
    errores.push('RUC del emisor es requerido');
  }
  
  if (!datos.cliente) {
    errores.push('Datos del cliente son requeridos');
  } else {
    if (!datos.cliente.razonSocial) {
      errores.push('Razón social del cliente es requerida');
    }
    if (!datos.cliente.numeroDocumento) {
      errores.push('Número de documento del cliente es requerido');
    }
  }
  
  if (!datos.documento) {
    errores.push('Datos del documento son requeridos');
  } else {
    if (!datos.documento.tipo) {
      errores.push('Tipo de documento es requerido');
    } else {
      const tipoStr = datos.documento.tipo.toString();
      if (!TIPOS_DOCUMENTO_VALIDOS[tipoStr]) {
        errores.push(`Tipo de documento '${tipoStr}' no es válido. Válidos: ${Object.keys(TIPOS_DOCUMENTO_VALIDOS).join(', ')}`);
      }
    }
    if (!datos.documento.serie) {
      errores.push('Serie del documento es requerida');
    }
    if (!datos.documento.numero) {
      errores.push('Número del documento es requerido');
    }
  }
  
  if (!datos.items || !Array.isArray(datos.items) || datos.items.length === 0) {
    errores.push('Al menos un ítem es requerido');
  }
  
  return errores;
}

// Generación de XML UBL 2.1 simplificado
function generarXMLUBL(datos) {
  try {
    const fecha = datos.documento.fechaEmision || new Date().toISOString().split('T')[0];
    const idComprobante = `${datos.documento.serie}-${formatearNumero(datos.documento.numero)}`;
    const currencyID = datos.documento.moneda || 'PEN';
    
    // Calcular totales
    const valorVentaTotal = datos.items.reduce((total, item) => {
      const valorItem = item.valorVenta || (item.precioUnitario * item.cantidad);
      return total + valorItem;
    }, 0);
    
    const totalIGV = datos.items.reduce((total, item) => {
      const valorItem = item.valorVenta || (item.precioUnitario * item.cantidad);
      const igvItem = item.igv || calcularIGV(valorItem);
      return total + igvItem;
    }, 0);
    
    const importeTotal = valorVentaTotal + totalIGV;

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2" xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2" xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <ext:UBLExtensions>
    <ext:UBLExtension>
      <ext:ExtensionURI>urn:oasis:names:specification:ubl:dsig:enveloped-signatures</ext:ExtensionURI>
      <ext:ExtensionContent></ext:ExtensionContent>
    </ext:UBLExtension>
  </ext:UBLExtensions>
  <cbc:UBLVersionID>UBL 2.1</cbc:UBLVersionID>
  <cbc:CustomizationID>2.0</cbc:CustomizationID>
  <cbc:ProfileID>${TIPOS_DOCUMENTO_VALIDOS[datos.documento.tipo.toString()]}</cbc:ProfileID>
  <cbc:ProfileExecutionID>${SUNAT_CONFIG.ENVIRONMENT === 'production' ? '2' : '1'}</cbc:ProfileExecutionID>
  <cbc:ID>${idComprobante}</cbc:ID>
  <cbc:IssueDate>
    <cbc:Value>${fecha}</cbc:Value>
  </cbc:IssueDate>
  <cbc:InvoiceTypeCode listAgencyName="PE:SUNAT">${datos.documento.tipo}</cbc:InvoiceTypeCode>
  <cac:AccountingSupplierParty>
    <cbc:AdditionalAccountID>1</cbc:AdditionalAccountID>
    <cac:Party>
      <cac:PartyLegalEntity>
        <cbc:RegistrationName>${SUNAT_CONFIG.RUC}</cbc:RegistrationName>
      </cac:PartyLegalEntity>
    </cac:Party>
  </cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty>
    <cbc:AdditionalAccountID>${datos.cliente.tipoDocumento || '6'}</cbc:AdditionalAccountID>
    <cac:Party>
      <cac:PartyLegalEntity>
        <cbc:RegistrationName>${datos.cliente.razonSocial}</cbc:RegistrationName>
      </cac:PartyLegalEntity>
    </cac:Party>
  </cac:AccountingCustomerParty>`;

    // Agregar líneas de detalle
    datos.items.forEach((item, index) => {
      const valorVenta = item.valorVenta || (item.precioUnitario * item.cantidad);
      const igv = item.igv || calcularIGV(valorVenta);
      const precioUnitario = item.precioUnitario;
      
      xml += `
  <cac:InvoiceLine>
    <cbc:ID>${index + 1}</cbc:ID>
    <cbc:InvoicedQuantity unitCode="NIU">${item.cantidad}</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="${currencyID}">${valorVenta.toFixed(2)}</cbc:LineExtensionAmount>
    <cac:TaxTotal>
      <cbc:TaxAmount currencyID="${currencyID}">${igv.toFixed(2)}</cbc:TaxAmount>
      <cac:TaxSubtotal>
        <cbc:TaxableAmount currencyID="${currencyID}">${valorVenta.toFixed(2)}</cbc:TaxableAmount>
        <cbc:TaxAmount currencyID="${currencyID}">${igv.toFixed(2)}</cbc:TaxAmount>
        <cac:TaxCategory>
          <cbc:ID>S</cbc:ID>
          <cbc:TaxTypeCode>IGV</cbc:TaxTypeCode>
        </cac:TaxCategory>
      </cac:TaxSubtotal>
    </cac:TaxTotal>
    <cac:Item>
      <cbc:Description>${item.descripcion}</cbc:Description>
    </cac:Item>
    <cac:Price>
      <cbc:PriceAmount currencyID="${currencyID}">${precioUnitario.toFixed(2)}</cbc:PriceAmount>
      <cbc:BaseQuantity unitCode="NIU">1</cbc:BaseQuantity>
    </cac:Price>
  </cac:InvoiceLine>`;
    });

    // Agregar totales
    xml += `
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="${currencyID}">${valorVentaTotal.toFixed(2)}</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="${currencyID}">${valorVentaTotal.toFixed(2)}</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="${currencyID}">${importeTotal.toFixed(2)}</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="${currencyID}">${importeTotal.toFixed(2)}</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
</Invoice>`;

    return xml;
  } catch (error) {
    console.error('Error en generarXMLUBL:', error);
    throw error;
  }
}

// Endpoints

// Health check
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Backend FEFACIL IA funcionando correctamente',
    timestamp: new Date().toISOString(),
    uptime: `${Math.floor(process.uptime() / 60)}m ${Math.floor(process.uptime() % 60)}s`,
    environment: SUNAT_CONFIG.ENVIRONMENT,
    sunat_config: {
      ruc: SUNAT_CONFIG.RUC,
      usuario: SUNAT_CONFIG.USUARIO,
      environment: SUNAT_CONFIG.ENVIRONMENT
    }
  });
});

// Endpoint de prueba
app.get('/api/test', (req, res) => {
  res.json({
    success: true,
    message: 'Backend FEFACIL IA funcionando correctamente',
    timestamp: new Date().toISOString(),
    uptime: `${Math.floor(process.uptime() / 60)}m ${Math.floor(process.uptime() % 60)}s`,
    endpoints: {
      health: '/health',
      test: '/api/test',
      generateXml: '/api/generar-xml',
      sendToSunat: '/api/enviar-sunat'
    },
    sunat_config: SUNAT_CONFIG,
    tipos_documento: Object.keys(TIPOS_DOCUMENTO_VALIDOS)
  });
});

// Generación de XML
app.post('/api/generar-xml', async (req, res) => {
  try {
    const datos = req.body;
    
    console.log('🔄 Generando XML para documento:', datos.documento?.tipo);
    
    // Validación mejorada de datos
    if (!datos || typeof datos !== 'object') {
      return res.status(400).json({
        success: false,
        error: 'Datos de factura requeridos',
        timestamp: new Date().toISOString()
      });
    }

    // Validación completa
    const errores = validarDatosFactura(datos);
    if (errores.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Error de validación',
        message: errores.join(', '),
        timestamp: new Date().toISOString()
      });
    }

    // Generar XML
    const xmlContent = generarXMLUBL(datos);
    
    console.log('✅ XML generado exitosamente');
    console.log('📄 Longitud del XML:', xmlContent.length);
    
    res.json({
      success: true,
      data: {
        xml: xmlContent,
        filename: `${SUNAT_CONFIG.RUC}-${datos.documento.tipo}-${datos.documento.serie}-${formatearNumero(datos.documento.numero)}.xml`,
        tipoDocumento: datos.documento.tipo,
        descripcion: TIPOS_DOCUMENTO_VALIDOS[datos.documento.tipo.toString()],
        totals: {
          valorVenta: datos.items.reduce((total, item) => total + (item.valorVenta || item.precioUnitario * item.cantidad), 0),
          totalIgv: datos.items.reduce((total, item) => total + (item.igv || calcularIGV(item.precioUnitario * item.cantidad)), 0),
          importeTotal: datos.items.reduce((total, item) => total + (item.valorVenta || item.precioUnitario * item.cantidad) + (item.igv || calcularIGV(item.precioUnitario * item.cantidad)), 0)
        }
      },
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ Error al generar XML:', error);
    res.status(500).json({
      success: false,
      error: 'Error al generar XML',
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Envío a SUNAT (simulado)
app.post('/api/enviar-sunat', async (req, res) => {
  try {
    const { xml, tipoDocumento } = req.body;
    
    console.log('🌐 Simulando envío a SUNAT:', tipoDocumento);
    console.log('🔍 URL de SUNAT:', SUNAT_CONFIG.ENVIRONMENT === 'production' ? 'PRODUCTION' : 'BETA');
    
    if (!xml) {
      return res.status(400).json({
        success: false,
        error: 'XML es requerido',
        timestamp: new Date().toISOString()
      });
    }

    // Simular envío exitoso
    console.log('📡 Simulando respuesta exitosa de SUNAT');
    
    res.json({
      success: true,
      data: {
        response: 'ENVÍO SIMULADO EXITOSO',
        statusCode: 200,
        sunat_environment: SUNAT_CONFIG.ENVIRONMENT,
        message: 'XML enviado exitosamente (simulado)',
        cdr: 'MESSAGE: Envío exitoso - Comprobante procesado correctamente'
      },
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ Error al enviar a SUNAT:', error);
    res.status(500).json({
      success: false,
      error: 'Error al enviar a SUNAT',
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Endpoint por defecto
app.get('/', (req, res) => {
  res.json({
    message: 'FEFACIL IA - Sistema de Facturación Electrónica',
    version: '1.0.0-simplificado',
    environment: SUNAT_CONFIG.ENVIRONMENT,
    endpoints: {
      health: 'GET /health',
      test: 'GET /api/test',
      generate_xml: 'POST /api/generar-xml',
      send_to_sunat: 'POST /api/enviar-sunat'
    },
    tipos_documento_soportados: Object.entries(TIPOS_DOCUMENTO_VALIDOS),
    timestamp: new Date().toISOString()
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`✅ Servidor iniciado en puerto ${PORT}`);
  console.log(`🌐 Entorno: ${SUNAT_CONFIG.ENVIRONMENT}`);
  console.log(`🔗 URLs disponibles:`);
  console.log(`   - Health: http://localhost:${PORT}/health`);
  console.log(`   - API Test: http://localhost:${PORT}/api/test`);
  console.log(`   - Generar XML: POST http://localhost:${PORT}/api/generar-xml`);
  console.log(`   - Enviar a SUNAT: POST http://localhost:${PORT}/api/enviar-sunat`);
  console.log('\n🎯 Sistema listo para recibir requests');
});

module.exports = app;