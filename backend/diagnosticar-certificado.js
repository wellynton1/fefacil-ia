import fs from 'fs';
import forge from 'node-forge';

/**
 * Script para diagnosticar problemas con certificados .PFX
 */

async function diagnosticarCertificado() {
  console.log('🔍 DIAGNÓSTICO DE CERTIFICADO .PFX');
  console.log('==================================\n');

  const certPath = './certificados/certificado-prueba-llama.pfx';
  const password = '12345678';

  try {
    console.log('1️⃣ Verificando archivo...');
    if (!fs.existsSync(certPath)) {
      console.log('❌ Archivo no encontrado:', certPath);
      return;
    }
    
    const stats = fs.statSync(certPath);
    console.log(`✅ Archivo encontrado: ${stats.size} bytes`);

    console.log('\n2️⃣ Intentando leer archivo...');
    const p12Binary = fs.readFileSync(certPath, 'binary');
    console.log(`✅ Archivo leído como binary: ${p12Binary.length} caracteres`);

    console.log('\n3️⃣ Probando conversión a ASN.1...');
    try {
      const asn1 = forge.asn1.fromDer(p12Binary);
      console.log('✅ Conversión ASN.1 exitosa');
      
      console.log('\n4️⃣ Intentando parsear PKCS#12...');
      const p12 = forge.pkcs12.pkcs12FromAsn1(asn1, password);
      console.log('✅ PKCS#12 parseado exitosamente');
      
      console.log('\n5️⃣ Extrayendo claves privadas...');
      const keys = p12.getBags({ bagType: forge.pki.oids.pkcs8ShroudedKeyBag });
      const keyBag = keys[forge.pki.oids.pkcs8ShroudedKeyBag][0];
      
      if (keyBag && keyBag.key) {
        console.log('✅ Clave privada extraída exitosamente');
        console.log('✅ Tipo de clave:', keyBag.key.n ? 'RSA' : 'Otro');
      } else {
        console.log('❌ No se pudo extraer la clave privada');
      }

      console.log('\n6️⃣ Extrayendo certificados...');
      const certBags = p12.getBags({ bagType: forge.pki.oids.certBag })[forge.pki.oids.certBag];
      if (certBags && certBags.length > 0) {
        const cert = certBags[0].cert;
        console.log('✅ Certificado extraído exitosamente');
        console.log('📧 Subject:', cert.subject.attributes.map(a => `${a.shortName}=${a.value}`).join(', '));
        console.log('📅 Válido desde:', cert.validity.notBefore.toISOString().split('T')[0]);
        console.log('📅 Válido hasta:', cert.validity.notAfter.toISOString().split('T')[0]);
      } else {
        console.log('❌ No se pudieron extraer certificados');
      }

    } catch (asnError) {
      console.log('❌ Error en ASN.1:', asnError.message);
      
      // Intentar con contraseña vacía
      console.log('\n🔄 Probando con contraseña vacía...');
      try {
        const asn1Empty = forge.asn1.fromDer(p12Binary);
        const p12Empty = forge.pkcs12.pkcs12FromAsn1(asn1Empty, '');
        console.log('✅ Funciona con contraseña vacía');
      } catch (emptyError) {
        console.log('❌ También falla con contraseña vacía:', emptyError.message);
      }
    }

  } catch (error) {
    console.error('❌ Error general:', error.message);
  }
}

// Ejecutar diagnóstico
if (import.meta.url === `file://${process.argv[1]}`) {
  diagnosticarCertificado();
}

export { diagnosticarCertificado };