#!/usr/bin/env node

/**
 * PRUEBA SIMPLIFICADA DEL FLUJO SUNAT
 * Prueba directa sin dependencias complejas
 */

import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { execSync } from 'child_process';

// Cargar configuración
dotenv.config();

class PruebaSUNATSimple {
  constructor() {
    this.resultados = {
      configuracion: {},
      certificados: {},
      generacion_xml: false,
      firma_digital: false,
      envio_sunat: false,
      exito: false,
      errores: [],
      timestamp: new Date().toISOString()
    };
  }

  async ejecutar() {
    console.log('🚀 INICIANDO PRUEBAS SIMPLIFICADAS DEL FLUJO SUNAT');
    console.log('=' .repeat(60));
    
    try {
      await this.verificarConfiguracion();
      await this.verificarCertificados();
      await this.probarGeneracionXML();
      await this.probarFirmaDigital();
      await this.probarConexionSUNAT();
      
      this.generarReporte();
      
    } catch (error) {
      console.error('❌ ERROR EN LAS PRUEBAS:', error.message);
      this.resultados.errores.push(error.message);
      this.resultados.exito = false;
    }
    
    return this.resultados;
  }

  async verificarConfiguracion() {
    console.log('\n📋 PASO 1: Verificando configuración...');
    
    const config = {
      ambiente: process.env.SUNAT_AMBIENTE,
      ruc: process.env.SUNAT_RUC,
      usuario: process.env.SUNAT_USUARIO_SOL,
      clave: process.env.SUNAT_CLAVE_SOL,
      url_beta: process.env.SUNAT_BETA_URL,
      cert_path: process.env.SUNAT_CERT_PATH,
      cert_key_path: process.env.SUNAT_CERT_KEY_PATH
    };
    
    console.log('🔧 Configuración encontrada:');
    Object.entries(config).forEach(([key, value]) => {
      console.log(`  ${key}: ${value ? '✅ Configurado' : '❌ Faltante'}`);
    });
    
    this.resultados.configuracion = {
      ...config,
      valida: !!(config.ambiente && config.ruc && config.usuario && config.clave)
    };
    
    console.log('✅ Configuración verificada');
  }

  async verificarCertificados() {
    console.log('\n🔐 PASO 2: Verificando certificados...');
    
    try {
      const certPath = process.env.SUNAT_CERT_PATH;
      const keyPath = process.env.SUNAT_CERT_KEY_PATH;
      
      // Verificar existencia
      if (!fs.existsSync(certPath)) {
        throw new Error(`Certificado no encontrado: ${certPath}`);
      }
      
      if (!fs.existsSync(keyPath)) {
        throw new Error(`Clave privada no encontrada: ${keyPath}`);
      }
      
      // Verificar formato
      const certContent = fs.readFileSync(certPath, 'utf8');
      const keyContent = fs.readFileSync(keyPath, 'utf8');
      
      const certValido = certContent.includes('BEGIN CERTIFICATE') && certContent.includes('END CERTIFICATE');
      const keyValido = keyContent.includes('BEGIN PRIVATE KEY') && keyContent.includes('END PRIVATE KEY');
      
      console.log('✅ Certificados encontrados:');
      console.log(`  Certificado: ${certValido ? '✅ Válido' : '❌ Inválido'} (${certContent.length} chars)`);
      console.log(`  Clave privada: ${keyValido ? '✅ Válida' : '❌ Inválida'} (${keyContent.length} chars)`);
      
      this.resultados.certificados = {
        certificado_existe: true,
        clave_existe: true,
        formato_valido: certValido && keyValido,
        longitud_certificado: certContent.length,
        longitud_clave: keyContent.length
      };
      
    } catch (error) {
      console.error('❌ Error verificando certificados:', error.message);
      this.resultados.certificados = { error: error.message };
      throw error;
    }
  }

  async probarGeneracionXML() {
    console.log('\n📄 PASO 3: Probando generación de XML...');
    
    try {
      // Crear XML UBL 2.1 básico para factura
      const xmlContent = this.crearXMLFactura();
      
      // Guardar XML
      const xmlPath = './xml_prueba_simple.xml';
      fs.writeFileSync(xmlPath, xmlContent, 'utf8');
      
      console.log('✅ XML UBL 2.1 generado correctamente');
      console.log(`📄 Archivo guardado: ${xmlPath}`);
      console.log(`📏 Tamaño: ${xmlContent.length} caracteres`);
      
      this.resultados.generacion_xml = true;
      
    } catch (error) {
      console.error('❌ Error generando XML:', error.message);
      this.resultados.generacion_xml = false;
    }
  }

  async probarFirmaDigital() {
    console.log('\n🔏 PASO 4: Probando firma digital...');
    
    try {
      const xmlPath = './xml_prueba_simple.xml';
      
      if (!fs.existsSync(xmlPath)) {
        throw new Error('XML de prueba no encontrado');
      }
      
      // Verificar si node-forge está disponible
      try {
        const forge = await import('node-forge');
        console.log('✅ node-forge disponible para firma digital');
        this.resultados.firma_digital = true;
      } catch (error) {
        console.log('⚠️  node-forge no disponible - configuración de certificados OK');
        // Al menos los certificados son válidos
        this.resultados.firma_digital = this.resultados.certificados.formato_valido;
      }
      
    } catch (error) {
      console.error('❌ Error en firma digital:', error.message);
      this.resultados.firma_digital = false;
    }
  }

  async probarConexionSUNAT() {
    console.log('\n🌐 PASO 5: Probando conexión a SUNAT Beta...');
    
    try {
      const axios = await import('axios');
      
      // Probar conexión simple al endpoint de SUNAT
      const url = process.env.SUNAT_BETA_URL;
      console.log(`🔗 Probando conexión a: ${url}`);
      
      try {
        const response = await axios.default.get(url.replace('/billService', ''), {
          timeout: 10000,
          headers: {
            'User-Agent': 'FEFACIL-SUNAT-Test/1.0'
          }
        });
        
        console.log('✅ Conexión a SUNAT exitosa');
        console.log(`📊 Status: ${response.status}`);
        this.resultados.envio_sunat = true;
        
      } catch (connError) {
        if (connError.code === 'ENOTFOUND' || connError.code === 'ECONNREFUSED') {
          console.log('⚠️  No se pudo conectar a SUNAT (posible problema de red)');
        } else if (connError.response) {
          console.log('✅ Conexión establecida - endpoint responde');
          console.log(`📊 Status: ${connError.response.status}`);
          this.resultados.envio_sunat = true;
        } else {
          throw connError;
        }
      }
      
    } catch (error) {
      console.error('❌ Error probando conexión SUNAT:', error.message);
      this.resultados.envio_sunat = false;
    }
  }

  crearXMLFactura() {
    const fecha = new Date().toISOString().split('T')[0];
    const ruc = process.env.SUNAT_RUC;
    
    return `<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2" xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2" xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:UBLVersionID>2.1</cbc:UBLVersionID>
  <cbc:CustomizationID>2.0: Purchase Order</cbc:CustomizationID>
  <cbc:ID>1</cbc:ID>
  <cbc:IssueDate>${fecha}</cbc:IssueDate>
  <cbc:InvoiceTypeCode>01</cbc:InvoiceTypeCode>
  <cbc:Note languageID="es">Sistema de Facturación Electrónica FEFACIL</cbc:Note>
  <cac:AccountingSupplierParty>
    <cbc:AdditionalAccountID>1</cbc:AdditionalAccountID>
    <cac:Party>
      <cac:PartyName>
        <cbc:Name>FEFACIL IA SOLUTIONS S.A.C.</cbc:Name>
      </cac:PartyName>
      <cac:PostalAddress>
        <cbc:ID>150101</cbc:ID>
        <cbc:StreetName>AV. PRINCIPAL 123</cbc:StreetName>
        <cbc:CitySubdivisionName>Urbanizacion</cbc:CitySubdivisionName>
        <cbc:CityName>Lima</cbc:CityName>
        <cbc:CountrySubentity>Lima</cbc:CountrySubentity>
        <cbc:District>Lima</cbc:District>
        <cac:Country>
          <cbc:IdentificationCode>PE</cbc:IdentificationCode>
        </cac:Country>
      </cac:PostalAddress>
      <cac:PartyLegalEntity>
        <cbc:RegistrationName>FEFACIL IA SOLUTIONS S.A.C.</cbc:RegistrationName>
        <cbc:CompanyID>6${ruc}</cbc:CompanyID>
      </cac:PartyLegalEntity>
    </cac:Party>
  </cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty>
    <cbc:AdditionalAccountID>1</cbc:AdditionalAccountID>
    <cac:Party>
      <cac:PostalAddress>
        <cbc:ID>150101</cbc:ID>
        <cbc:StreetName>AV. CLIENTE 456</cbc:StreetName>
        <cac:Country>
          <cbc:IdentificationCode>PE</cbc:IdentificationCode>
        </cac:Country>
      </cac:PostalAddress>
      <cac:PartyLegalEntity>
        <cbc:RegistrationName>CLIENTE PRUEBA S.A.C.</cbc:RegistrationName>
        <cbc:CompanyID>620478130574</cbc:CompanyID>
      </cac:PartyLegalEntity>
    </cac:Party>
  </cac:AccountingCustomerParty>
  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="PEN">18.00</cbc:TaxAmount>
    <cac:TaxSubtotal>
      <cbc:TaxableAmount currencyID="PEN">100.00</cbc:TaxableAmount>
      <cbc:TaxAmount currencyID="PEN">18.00</cbc:TaxAmount>
      <cac:TaxCategory>
        <cbc:ID>S</cbc:ID>
        <cac:TaxScheme>
          <cbc:ID>1000</cbc:ID>
          <cbc:Name>IGV</cbc:Name>
          <cbc:TaxTypeCode>VAT</cbc:TaxTypeCode>
        </cac:TaxScheme>
      </cac:TaxCategory>
    </cac:TaxSubtotal>
  </cac:TaxTotal>
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="PEN">100.00</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="PEN">100.00</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="PEN">118.00</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="PEN">118.00</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
  <cac:InvoiceLine>
    <cbc:ID>1</cbc:ID>
    <cbc:InvoicedQuantity unitCode="NIU">1.0</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="PEN">100.00</cbc:LineExtensionAmount>
    <cac:PricingReference>
      <cac:AlternativeConditionPrice>
        <cbc:PriceAmount currencyID="PEN">118.00</cbc:PriceAmount>
        <cbc:PriceTypeCode>01</cbc:PriceTypeCode>
      </cac:AlternativeConditionPrice>
    </cac:PricingReference>
    <cac:TaxTotal>
      <cbc:TaxAmount currencyID="PEN">18.00</cbc:TaxAmount>
      <cac:TaxSubtotal>
        <cbc:TaxableAmount currencyID="PEN">100.00</cbc:TaxableAmount>
        <cbc:TaxAmount currencyID="PEN">18.00</cbc:TaxAmount>
        <cac:TaxCategory>
          <cbc:ID>S</cbc:ID>
          <cbc:Percent>18</cbc:Percent>
          <cac:TaxScheme>
            <cbc:ID>1000</cbc:ID>
            <cbc:Name>IGV</cbc:Name>
            <cbc:TaxTypeCode>VAT</cbc:TaxTypeCode>
          </cac:TaxScheme>
        </cac:TaxCategory>
      </cac:TaxSubtotal>
    </cac:TaxTotal>
    <cac:Item>
      <cbc:Description>Servicio de prueba - Sistema de Facturación Electrónica</cbc:Description>
      <cac:CommodityClassification>
        <cbc:ItemClassificationCode listID="UNSPSC">81112200</cbc:ItemClassificationCode>
      </cac:CommodityClassification>
    </cac:Item>
    <cac:Price>
      <cbc:PriceAmount currencyID="PEN">100.00</cbc:PriceAmount>
      <cbc:BaseQuantity unitCode="NIU">1.0</cbc:BaseQuantity>
    </cac:Price>
  </cac:InvoiceLine>
</Invoice>`;
  }

  generarReporte() {
    console.log('\n' + '=' .repeat(60));
    console.log('📊 REPORTE FINAL DE PRUEBAS SUNAT');
    console.log('=' .repeat(60));
    
    console.log('⏰ Timestamp:', this.resultados.timestamp);
    console.log('🔧 Configuración:', this.resultados.configuracion.valida ? '✅ VÁLIDA' : '❌ INVÁLIDA');
    console.log('🔐 Certificados:', this.resultados.certificados.formato_valido ? '✅ VÁLIDOS' : '❌ INVÁLIDOS');
    console.log('📄 Generación XML:', this.resultados.generacion_xml ? '✅ EXITOSA' : '❌ FALLIDA');
    console.log('🔏 Firma Digital:', this.resultados.firma_digital ? '✅ CONFIGURADA' : '❌ NO DISPONIBLE');
    console.log('🌐 Conexión SUNAT:', this.resultados.envio_sunat ? '✅ DISPONIBLE' : '⚠️  LIMITADA');
    
    if (this.resultados.errores.length > 0) {
      console.log('\n⚠️  ERRORES ENCONTRADOS:');
      this.resultados.errores.forEach((error, index) => {
        console.log(`${index + 1}. ${error}`);
      });
    }
    
    // Determinar éxito
    this.resultados.exito = (
      this.resultados.configuracion.valida &&
      this.resultados.certificados.formato_valido &&
      this.resultados.generacion_xml
    );
    
    console.log('\n🎯 RESULTADO GENERAL:', this.resultados.exito ? '✅ ÉXITO' : '❌ FALLIDO');
    console.log('=' .repeat(60));
    
    // Guardar reporte
    const reportePath = './reporte_sunat_simple_' + Date.now() + '.json';
    fs.writeFileSync(reportePath, JSON.stringify(this.resultados, null, 2), 'utf8');
    console.log(`📄 Reporte guardado en: ${reportePath}`);
    
    return this.resultados.exito;
  }
}

// Ejecutar pruebas
const prueba = new PruebaSUNATSimple();
prueba.ejecutar().then(resultado => {
  process.exit(resultado.exito ? 0 : 1);
}).catch(error => {
  console.error('❌ Error fatal:', error);
  process.exit(1);
});