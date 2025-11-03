const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const https = require('https');
const xml2js = require('xml2js');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.text({ type: 'application/xml', limit: '50mb' }));

// Configuración SUNAT
const SUNAT_CONFIG = {
  RUC: process.env.SUNAT_RUC || '10434433130',
  USUARIO: process.env.SUNAT_USUARIO || 'WELLYNTO',
  PASSWORD: process.env.SUNAT_PASSWORD || 'Guillermo123',
  BETA_URL: 'https://e-beta.sunat.gob.pe/ol-ti-itcpfegem/bigbang/gem',
  PROD_URL: 'https://e-factura.sunat.gob.pe/ol-ti-itcpfegem/bigbang/gem',
  ENVIRONMENT: process.env.NODE_ENV === 'production' ? 'production' : 'beta'
};

// Tipos de documento válidos para SUNAT
const TIPOS_DOCUMENTO_VALIDOS = {
  '01': 'Factura de Venta',
  '03': 'Boleta de Venta', 
  '07': 'Nota de Crédito',
  '08': 'Nota de Débito',
  '12': 'Ticket de Salida',
  '16': 'Pasaje para Embarcaciones',
  '18': 'Pasaje para Transporte Público',
  '20': 'Ingresos por Cuenta Propia',
  '21': 'Ingresos por Cuenta de Terceros',
  '22': 'Transacciones Comerciales sin Embarque',
  '24': 'Ingresos Reducción Algodón',
  '25': 'Ingresos Agrícolas Semilla Afectada',
  '26': 'Ingresos Peces'  // Entrada más para productospescadores
};

console.log('🚀 FEFACIL IA Backend - Sistema de Facturación Electrónica');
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

function generarUUID() {
  return crypto.randomUUID();
}

// Validación de datos de factura
function validarDatosFactura(datos) {
  const errores = [];
  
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
    } else if (!TIPOS_DOCUMENTO_VALIDOS[datos.documento.tipo.toString()]) {
      errores.push(`Tipo de documento '${datos.documento.tipo}' no es válido. Válidos: ${Object.keys(TIPOS_DOCUMENTO_VALIDOS).join(', ')}`);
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

// Generación de XML UBL 2.1
function generarXMLUBL(datos) {
  const fecha = datos.documento.fechaEmision || new Date().toISOString().split('T')[0];
  const fechaCompleta = new Date().toISOString();
  const idComprobante = `${datos.documento.serie}-${formatearNumero(datos.documento.numero)}`;
  const currencyID = datos.documento.moneda || 'PEN';
  const valorVentaTotal = datos.items.reduce((total, item) => total + (item.valorVenta || item.precioUnitario * item.cantidad), 0);
  const totalIGV = datos.items.reduce((total, item) => total + (item.igv || calcularIGV(item.precioUnitario * item.cantidad)), 0);
  const importeTotal = valorVentaTotal + totalIGV;

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2" xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2" xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2" xmlns:ccts="urn:unespecial:un:pe:invoice:1.0" xmlns:ds="http://www.w3.org/2000/09/xmldsig#" xmlns:ext="urn:oasis:names:specification:ubl:schema:xsd:CommonExtensionComponents-2" xmlns:sig="urn:oasis:names:specification:ubl:schema:xsd:CommonSignatureComponents-2" xmlns:sigac="urn:oasis:names:specification:ubl:schema:xsd:SignatureAggregateComponents-2" xmlns:sigc="urn:oasis:names:specification:ubl:schema:xsd:SignatureComponents-2" xmlns:stat="urn:pe:gob:sunat:cpe:com:documento:status:1.0" xmlns:Disadap="urn:oasis:names:specification:ubl:schema:xsd:CommonDisabilityAdjustments-2" xmlns:dsig="http://www.w3.org/2000/09/xmldsig#" xmlns:format="urn:oasis:names:specification:ubl:schema:xsd:CommonFormatComponents-2" xmlns:lexbox="urn:oasis:names:specification:ubl:schema:xsd:CommonUnqualifiedDataTypes-2" xmlns:qdt="urn:oasis:names:specification:ubl:schema:xsd:QualifiedDataTypes-2" xmlns:sac="urn:oasis:names:specification:ubl:schema:xsd:SignatureAggregateComponents-2" xmlns:sat="urn:oasis:names:specification:ubl:schema:xsd:CommonSignatureComponents-2" xmlns:udt="urn:oasis:names:specification:ubl:schema:xsd:UnqualifiedDataTypes-2" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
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
  <cbc:UUID schemeID="2" schemeName="Signature" schemeAgencyName="PE-SUNAT" schemeAgencyURI="http://www.sat.gob.pe/eng" schemeDataURI="https://www.sat.gob.pe/eng">${generarUUID()}</cbc:UUID>
  <cbc:IssueDate>
    <cbc:Value>${fecha}</cbc:Value>
  </cbc:IssueDate>
  <cbc:IssueTime>
    <cbc:Value>${fechaCompleta.split('T')[1].split('.')[0]}</cbc:Value>
  </cbc:IssueTime>
  <cbc:InvoiceTypeCode listAgencyName="PE:SUNAT" listSchemeURI="urn:pe:gob:sunat:cpe:com:documento:type:6">${datos.documento.tipo}</cbc:InvoiceTypeCode>
  <cbc:Note languageLocaleName="es-PE" languageID="es">
    <cbc:Value>Documento simplificado</cbc:Value>
  </cbc:Note>
  <cac:Signature>
    <cbc:ID>IDSignature</cbc:ID>
    <cac:SignatoryParty>
      <cac:PartyIdentification>
        <cbc:ID>${SUNAT_CONFIG.RUC}</cbc:ID>
      </cac:PartyIdentification>
    </cac:SignatoryParty>
    <cac:DigitalSignatureAttachment>
      <cac:ExternalReference>
        <cbc:URI>IDSignature</cbc:URI>
      </cac:ExternalReference>
    </cac:DigitalSignatureAttachment>
  </cac:Signature>
  <cac:AccountingSupplierParty>
    <cbc:AdditionalAccountID>1</cbc:AdditionalAccountID>
    <cac:Party>
      <cac:PostalAddress>
        <cbc:ID>150101</cbc:ID>
        <cbc:AddressTypeCode>1</cbc:AddressTypeCode>
        <cbc:CitySubdivisionName>5000- 06</cbc:CitySubdivisionName>
        <cbc:CityName>LIMA</cbc:CityName>
        <cbc:CountrySubentity>15</cbc:CountrySubentity>
        <cbc:CountrySubentityName>LIMA</cbc:CountrySubentityName>
        <cbc:District>CERCADO DE LIMA</cbc:District>
        <cac:AddressLine>
          <cbc:Line>CAL. CHICLAYO NRO. 123</cbc:Line>
        </cac:AddressLine>
        <cac:Country>
          <cbc:IdentificationCode>PE</cbc:IdentificationCode>
          <cbc:NameElement>PE</cbc:NameElement>
        </cac:Country>
      </cac:PostalAddress>
    </cac:Party>
  </cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty>
    <cbc:AdditionalAccountID>${datos.cliente.tipoDocumento || '6'}</cbc:AdditionalAccountID>
    <cac:Party>
      <cac:PostalAddress>
        <cbc:ID>150101</cbc:ID>
        <cbc:CityName>LIMA</cbc:CityName>
        <cbc:CountrySubentity>LIMA</cbc:CountrySubentityName>
        <cbc:District>LIMA</cbc:District>
        <cac:Country>
          <cbc:IdentificationCode>PE</cbc:IdentificationCode>
        </cac:Country>
      </cac:PostalAddress>
    </cac:Party>
    <cac:PartyLegalEntity>
      <cbc:RegistrationName>${datos.cliente.razonSocial}</cbc:RegistrationName>
    </cac:PartyLegalEntity>
  </cac:AccountingCustomerParty>
  <cac:PaymentMeans>
    <cbc:ID>Contado</cbc:ID>
    <cbc:PaymentMeansCode listAgencyName="PE:SUNAT" listSchemeURI="urn:pe:gob:sunat:cpe:com:documento:status:1.0">0</cbc:PaymentMeansCode>
    <cac:PayeeFinancialAccount>
      <cbc:ID>${SUNAT_CONFIG.RUC}</cbc:ID>
    </cac:PayeeFinancialAccount>
  </cac:PaymentMeans>`;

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
    <cac:PricingReference>
      <cac:AlternativeConditionPrice>
        <cbc:PriceAmount currencyID="${currencyID}">${precioUnitario.toFixed(2)}</cbc:PriceAmount>
        <cbc:PriceTypeCode listAgencyName="PE:SUNAT" listSchemeURI="urn:pe:gob:sunat:cpe:com:documento:type:6">01</cbc:PriceTypeCode>
      </cac:AlternativeConditionPrice>
    </cac:PricingReference>
    <cac:TaxTotal>
      <cbc:TaxAmount currencyID="${currencyID}">${igv.toFixed(2)}</cbc:TaxAmount>
      <cac:TaxSubtotal>
        <cbc:TaxableAmount currencyID="${currencyID}">${valorVenta.toFixed(2)}</cbc:TaxableAmount>
        <cbc:TaxAmount currencyID="${currencyID}">${igv.toFixed(2)}</cbc:TaxAmount>
        <cac:TaxCategory>
          <cbc:ID>S</cbc:ID>
          <cbc:TaxTypeCode>IGV</cbc:TaxTypeCode>
          <cac:TaxScheme>
            <cbc:ID>1000</cbc:ID>
            <cbc:Name>IGV</cbc:Name>
            <cbc:TaxTypeCode>VAT</cbc:TaxTypeCode>
          </cac:TaxScheme>
        </cac:TaxCategory>
      </cac:TaxSubtotal>
      <cac:TaxScheme>
        <cbc:ID>1000</cbc:ID>
        <cbc:Name>IGV</cbc:Name>
        <cbc:TaxTypeCode>VAT</cbc:TaxTypeCode>
      </cac:TaxScheme>
    </cac:TaxTotal>
    <cac:Item>
      <cbc:Description>${item.descripcion}</cbc:Description>
      <cac:CommodityClassification>
        <cbc:ItemClassificationCode listID="UNSPSC" listAgencyName="GS1 US" listSchemeURI="http://www.unspsc.org">${item.codigoProducto || '01'}</cbc:ItemClassificationCode>
      </cac:CommodityClassification>
    </cac:Item>
    <cac:Price>
      <cbc:PriceAmount currencyID="${currencyID}">${precioUnitario.toFixed(2)}</cbc:PriceAmount>
      <cbc:BaseQuantity unitCode="NIU">1</cbc:BaseQuantity>
    </cac:Price>
  </cac:InvoiceLine>`;
  });

  // Agregar totales
  xml += `
  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="${currencyID}">${totalIGV.toFixed(2)}</cbc:TaxAmount>
    <cac:TaxSubtotal>
      <cbc:TaxableAmount currencyID="${currencyID}">${valorVentaTotal.toFixed(2)}</cbc:TaxableAmount>
      <cbc:TaxAmount currencyID="${currencyID}">${totalIGV.toFixed(2)}</cbc:TaxAmount>
      <cac:TaxCategory>
        <cbc:ID>S</cbc:ID>
        <cbc:TaxTypeCode>IGV</cbc:TaxTypeCode>
        <cac:TaxScheme>
          <cbc:ID>1000</cbc:ID>
          <cbc:Name>IGV</cbc:Name>
          <cbc:TaxTypeCode>VAT</cbc:TaxTypeCode>
        </cac:TaxScheme>
      </cac:TaxCategory>
    </cac:TaxSubtotal>
    <cac:TaxScheme>
      <cbc:ID>1000</cbc:ID>
      <cbc:Name>IGV</cbc:Name>
      <cbc:TaxTypeCode>VAT</cbc:TaxTypeCode>
    </cac:TaxScheme>
  </cac:TaxTotal>
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="${currencyID}">${valorVentaTotal.toFixed(2)}</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="${currencyID}">${valorVentaTotal.toFixed(2)}</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="${currencyID}">${importeTotal.toFixed(2)}</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="${currencyID}">${importeTotal.toFixed(2)}</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
</Invoice>`;

  return xml;
}

// Envío a SUNAT
function enviarASUNAT(xmlContent, tipoDocumento) {
  return new Promise((resolve, reject) => {
    const url = SUNAT_CONFIG.ENVIRONMENT === 'production' ? SUNAT_CONFIG.PROD_URL : SUNAT_CONFIG.BETA_URL;
    
    const authString = Buffer.from(`${SUNAT_CONFIG.USUARIO}:${SUNAT_CONFIG.PASSWORD}`).toString('base64');
    const filename = `${SUNAT_CONFIG.RUC}-${tipoDocumento}-${new Date().toISOString().split('T')[0]}-${Date.now()}.XML`;
    
    const postData = `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:rep="http://wcf.dne.colombia.gov.co">
  <soapenv:Header/>
  <soapenv:Body>
    <rep:RegistroCompletoDane>
      <rep:datos>
        <rep:numDoc>${filename}</rep:numDoc>
        <rep:formato>XML</rep:formato>
        <rep:contenido>${xmlContent}</rep:contenido>
        <rep:opcion>1</rep:opcion>
        <rep:razonSocial>${SUNAT_CONFIG.RUC}</rep:razonSocial>
      </rep:datos>
    </rep:RegistroCompletoDane>
  </soapenv:Body>
</soapenv:Envelope>`;

    const options = {
      hostname: new URL(url).hostname,
      port: 443,
      path: new URL(url).pathname,
      method: 'POST',
      headers: {
        'Authorization': `Basic ${authString}`,
        'Content-Type': 'text/xml',
        'SOAPAction': '',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          data: data,
          headers: res.headers
        });
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.write(postData);
    req.end();
  });
}

// Endpoints de la API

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

// Envío a SUNAT
app.post('/api/enviar-sunat', async (req, res) => {
  try {
    const { xml, tipoDocumento } = req.body;
    
    console.log('🌐 Enviando a SUNAT:', tipoDocumento);
    console.log('🔍 URL de SUNAT:', SUNAT_CONFIG.ENVIRONMENT === 'production' ? 'PRODUCTION' : 'BETA');
    
    if (!xml) {
      return res.status(400).json({
        success: false,
        error: 'XML es requerido',
        timestamp: new Date().toISOString()
      });
    }

    // Enviar a SUNAT
    const response = await enviarASUNAT(xml, tipoDocumento || '01');
    
    console.log('📡 Respuesta de SUNAT - Status:', response.statusCode);
    
    res.json({
      success: true,
      data: {
        response: response.data,
        statusCode: response.statusCode,
        sunat_environment: SUNAT_CONFIG.ENVIRONMENT,
        response_headers: response.headers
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

// Consulta de CDR
app.get('/api/consultar/:tipo/:serie/:numero', (req, res) => {
  const { tipo, serie, numero } = req.params;
  
  console.log('🔍 Consultando CDR:', `${tipo}-${serie}-${numero}`);
  
  res.json({
    success: true,
    message: 'Consulta de CDR simulada - funcionalidad en desarrollo',
    data: {
      tipo,
      serie,
      numero,
      estado: 'pendiente',
      cdr: 'Por implementar conexión con SUNAT para consulta automática de CDR'
    },
    timestamp: new Date().toISOString()
  });
});

// Logs y monitoreo
app.get('/api/status', (req, res) => {
  const memoryUsage = process.memoryUsage();
  
  res.json({
    success: true,
    timestamp: new Date().toISOString(),
    uptime: `${Math.floor(process.uptime() / 60)}m ${Math.floor(process.uptime() % 60)}s`,
    memory: {
      rss: Math.round(memoryUsage.rss / 1024 / 1024) + ' MB',
      heapTotal: Math.round(memoryUsage.heapTotal / 1024 / 1024) + ' MB',
      heapUsed: Math.round(memoryUsage.heapUsed / 1024 / 1024) + ' MB',
      external: Math.round(memoryUsage.external / 1024 / 1024) + ' MB'
    },
    environment: {
      node: process.version,
      platform: process.platform,
      arch: process.arch,
      sunat_environment: SUNAT_CONFIG.ENVIRONMENT
    },
    sunat_config: {
      ruc: SUNAT_CONFIG.RUC,
      usuario: SUNAT_CONFIG.USUARIO,
      environment: SUNAT_CONFIG.ENVIRONMENT
    }
  });
});

// Endpoint por defecto
app.get('/', (req, res) => {
  res.json({
    message: 'FEFACIL IA - Sistema de Facturación Electrónica',
    version: '1.0.0',
    environment: SUNAT_CONFIG.ENVIRONMENT,
    endpoints: {
      health: 'GET /health',
      test: 'GET /api/test',
      generate_xml: 'POST /api/generar-xml',
      send_to_sunat: 'POST /api/enviar-sunat',
      consultar_cdr: 'GET /api/consultar/:tipo/:serie/:numero',
      status: 'GET /api/status'
    },
    tipos_documento_soportados: Object.entries(TIPOS_DOCUMENTO_VALIDOS),
    timestamp: new Date().toISOString()
  });
});

// Manejo de errores
app.use((err, req, res, next) => {
  console.error('❌ Error no manejado:', err);
  res.status(500).json({
    success: false,
    error: 'Error interno del servidor',
    message: err.message,
    timestamp: new Date().toISOString()
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🔄 Recibida señal SIGTERM, cerrando servidor...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🔄 Recibida señal SIGINT, cerrando servidor...');
  process.exit(0);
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
  
  // Sistema listo para recibir requests
  console.log('\n🎯 Sistema listo para recibir requests');
});

module.exports = app;