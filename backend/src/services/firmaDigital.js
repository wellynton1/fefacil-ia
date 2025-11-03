import forge from 'node-forge';
import fs from 'fs';
import { create } from 'xmlbuilder2';

/**
 * Firma digitalmente un XML con certificado .P12 (versión simplificada)
 */
export async function firmarXML(xmlContent, certPath, keyPath, password = '') {
  try {
    console.log('🔐 Iniciando proceso de firma digital...');
    
    // Determinar el tipo de certificado
    const isP12 = certPath.toLowerCase().endsWith('.p12') || certPath.toLowerCase().endsWith('.pfx');
    
    let cert, privateKey;
    
    if (isP12) {
      // Certificado .P12 (contiene certificado y clave privada)
      const p12Binary = fs.readFileSync(certPath, 'binary');
      const p12 = forge.pkcs12.pkcs12FromAsn1(forge.asn1.fromDer(p12Binary), password);
      
      const keys = p12.getBags({ bagType: forge.pki.oids.pkcs8ShroudedKeyBag });
      const keyBag = keys[forge.pki.oids.pkcs8ShroudedKeyBag][0];
      
      if (!keyBag || !keyBag.key) {
        throw new Error('No se pudo extraer la clave privada del certificado .P12. Verifica la contraseña.');
      }
      
      privateKey = keyBag.key;
      
      // Extraer certificado
      const certBags = p12.getBags({ bagType: forge.pki.oids.certBag })[forge.pki.oids.certBag];
      if (!certBags || certBags.length === 0) {
        throw new Error('No se pudo extraer el certificado del archivo .P12');
      }
      cert = certBags[0].cert;
      
      console.log('✅ Certificado .P12 cargado correctamente');
      console.log('📧 Subject:', cert.subject.attributes.map(a => `${a.shortName}=${a.value}`).join(', '));
    } else {
      // Certificado PEM separado (método anterior)
      const certPem = fs.readFileSync(certPath, 'utf8');
      const keyPem = fs.readFileSync(keyPath, 'utf8');

      // Parsear certificado y clave
      cert = forge.pki.certificateFromPem(certPem);
      privateKey = forge.pki.privateKeyFromPem(keyPem);
      
      console.log('✅ Certificado PEM cargado correctamente');
    }

    // Convertir XML string a documento
    const doc = create(xmlContent);
    const xmlString = doc.toString();

    console.log('🔐 Creando hash SHA-1 del XML...');
    // Crear hash SHA-1 del contenido (SUNAT usa SHA-1, no SHA-256)
    const md = forge.md.sha1.create();
    md.update(xmlString, 'utf8');
    const digest = md.digest().toHex();
    console.log('✅ Hash SHA-1 creado:', digest.substring(0, 20) + '...');

    // Firmar el hash
    console.log('✍️ Firmando con clave privada RSA...');
    const signature = privateKey.sign(md);
    
    // Convertir signature a base64 usando método alternativo
    const signatureBytes = forge.util.createBuffer(signature).getBytes();
    const signatureBase64 = forge.util.encode64(signatureBytes);
    console.log('✅ Firma creada y codificada');

    // Obtener información del certificado en base64
    console.log('📋 Codificando certificado...');
    const certAsn1 = forge.pki.certificateToAsn1(cert);
    const certDer = forge.asn1.toDer(certAsn1);
    const certBase64 = forge.util.encode64(certDer.getBytes());
    console.log('✅ Certificado codificado en base64');

    // Insertar firma en el XML
    const xmlFirmado = insertarFirmaEnXML(xmlString, signatureBase64, certBase64, digest);

    console.log('🎉 XML firmado exitosamente');
    return xmlFirmado;

  } catch (error) {
    console.error('❌ Error al firmar XML:', error.message);
    console.error('Stack trace:', error.stack);
    throw new Error(`Error en firma digital: ${error.message}`);
  }
}

/**
 * Inserta la firma digital en el XML UBL
 */
function insertarFirmaEnXML(xmlString, signatureValue, certValue, digestValue) {
  console.log('🔧 Insertando firma en XML...');
  
  // Buscar el nodo ExtensionContent y agregar la firma
  const signatureXML = `
    <ds:Signature Id="signatureKG">
      <ds:SignedInfo>
        <ds:CanonicalizationMethod Algorithm="http://www.w3.org/TR/2001/REC-xml-c14n-20010315"/>
        <ds:SignatureMethod Algorithm="http://www.w3.org/2000/09/xmldsig#rsa-sha1"/>
        <ds:Reference URI="">
          <ds:Transforms>
            <ds:Transform Algorithm="http://www.w3.org/2000/09/xmldsig#enveloped-signature"/>
          </ds:Transforms>
          <ds:DigestMethod Algorithm="http://www.w3.org/2000/09/xmldsig#sha1"/>
          <ds:DigestValue>${digestValue}</ds:DigestValue>
        </ds:Reference>
      </ds:SignedInfo>
      <ds:SignatureValue>${signatureValue}</ds:SignatureValue>
      <ds:KeyInfo>
        <ds:X509Data>
          <ds:X509Certificate>${certValue}</ds:X509Certificate>
        </ds:X509Data>
      </ds:KeyInfo>
    </ds:Signature>
  `;

  // Insertar en el ExtensionContent
  const resultado = xmlString.replace(
    /<ext:ExtensionContent\s*\/>/,
    `<ext:ExtensionContent>${signatureXML}</ext:ExtensionContent>`
  );
  
  console.log('✅ Firma insertada en XML');
  return resultado;
}

/**
 * Verifica si un certificado es válido
 */
export function verificarCertificado(certPath) {
  try {
    const isP12 = certPath.toLowerCase().endsWith('.p12') || certPath.toLowerCase().endsWith('.pfx');
    
    if (isP12) {
      const p12Binary = fs.readFileSync(certPath, 'binary');
      const p12 = forge.pkcs12.pkcs12FromAsn1(forge.asn1.fromDer(p12Binary), '');
      
      const certBags = p12.getBags({ bagType: forge.pki.oids.certBag })[forge.pki.oids.certBag];
      if (!certBags || certBags.length === 0) {
        return { valido: false, error: 'No se pudo extraer certificado' };
      }
      
      const cert = certBags[0].cert;
      const ahora = new Date();
      const valido = ahora >= cert.validity.notBefore && ahora <= cert.validity.notAfter;
      
      return {
        valido,
        notBefore: cert.validity.notBefore,
        notAfter: cert.validity.notAfter,
        subject: cert.subject.attributes.map(a => `${a.shortName}=${a.value}`).join(', ')
      };
    } else {
      const certPem = fs.readFileSync(certPath, 'utf8');
      const cert = forge.pki.certificateFromPem(certPem);
      
      const ahora = new Date();
      const valido = ahora >= cert.validity.notBefore && ahora <= cert.validity.notAfter;
      
      return {
        valido,
        notBefore: cert.validity.notBefore,
        notAfter: cert.validity.notAfter,
        subject: cert.subject.attributes.map(a => `${a.shortName}=${a.value}`).join(', ')
      };
    }
  } catch (error) {
    return { valido: false, error: error.message };
  }
}

export default { firmarXML, verificarCertificado };