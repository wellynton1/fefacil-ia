import fs from 'fs';
import path from 'path';
import { generarFacturaXML } from './src/services/generadorXML.js';
import { firmarXML } from './src/services/firmaDigital.js';

// CONFIGURACIÓN DE CERTIFICADO DE PRUEBA
const CONFIG_CERTIFICADO = {
  // Certificado .PFX de Llama.pe (formato PKCS#12)
  ruta: './certificados/certificado-prueba-llama.pfx', // Renombra tu archivo .pfx a este nombre
  password: '12345678', // Contraseña proporcionada por el usuario
  
  // Opción 2: Certificado PEM separado (comentado por defecto)
  // certPath: './certificados/certificado.pem',
  // keyPath: './certificados/clave_privada.pem'
};

async function generarXmlFirmadoParaSunat() {
  console.log('🔧 GENERANDO XML FIRMADO PARA SUNAT BETA');
  console.log('==========================================\n');

  try {
    // 1. Generar XML UBL
    console.log('📄 Paso 1: Generando XML UBL 2.1...');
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

    const xmlSinFirma = generarFacturaXML(datosFactura);
    const archivoXml = '20123456789-01-F001-00015.xml';
    
    fs.writeFileSync(archivoXml, xmlSinFirma);
    console.log(`✅ XML generado: ${archivoXml}`);

    // 2. Firmar XML
    console.log('✍️ Paso 2: Aplicando firma digital...');
    
    // Verificar que existe el certificado
    if (!fs.existsSync(CONFIG_CERTIFICADO.ruta)) {
      throw new Error(`❌ Certificado no encontrado: ${CONFIG_CERTIFICADO.ruta}
      
💡 Configuración para certificado de Llama.pe:
1. Renombra tu archivo .pfx de Llama.pe a: certificado-prueba-llama.pfx
2. Guárdalo en: ./certificados/
3. Actualiza la contraseña en CONFIG_CERTIFICADO.password
4. Vuelve a ejecutar este script`);
    }
    
    console.log('🔐 Usando certificado:', CONFIG_CERTIFICADO.ruta);
    
    const xmlFirmado = await firmarXML(
      xmlSinFirma,
      CONFIG_CERTIFICADO.ruta,
      null, // No se usa para .P12
      CONFIG_CERTIFICADO.password
    );
    const archivoXmlFirmado = '20123456789-01-F001-00015_FIRMADO.xml';
    
    fs.writeFileSync(archivoXmlFirmado, xmlFirmado);
    console.log(`✅ XML firmado: ${archivoXmlFirmado}`);

    // 3. Crear ZIP con XML firmado
    console.log('📦 Paso 3: Creando ZIP para SUNAT...');
    const { execSync } = await import('child_process');
    
    // Eliminar ZIP anterior si existe
    try {
      execSync(`rm -f 20123456789-01-F001-00015.zip`);
    } catch (e) {
      // Ignorar si no existe
    }
    
    // Crear nuevo ZIP
    execSync(`zip 20123456789-01-F001-00015.zip ${archivoXmlFirmado}`);
    
    console.log(`✅ ZIP creado: 20123456789-01-F001-00015.zip`);

    // 4. Verificar contenido del ZIP
    console.log('\n📋 Verificando contenido del ZIP...');
    const resultadoZip = execSync('unzip -l 20123456789-01-F001-00015.zip', { encoding: 'utf8' });
    console.log(resultadoZip);

    console.log('\n🎉 PROCESO COMPLETADO EXITOSAMENTE');
    console.log('El archivo está listo para enviar a SUNAT Beta');
    
    return true;

  } catch (error) {
    console.error('❌ Error en el proceso:', error.message);
    throw error;
  }
}

// Ejecutar si es llamado directamente
if (import.meta.url === `file://${process.argv[1]}`) {
  generarXmlFirmadoParaSunat()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

export { generarXmlFirmadoParaSunat };