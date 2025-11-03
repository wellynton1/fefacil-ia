import archiver from 'archiver';
import fs from 'fs';
import path from 'path';
import { promises as fsPromises } from 'fs';
import logger from '../utils/logger.js';

/**
 * Crea un archivo ZIP con el XML
 */
export async function crearZIP(xmlPath, outputZipPath) {
  try {
    return new Promise((resolve, reject) => {
      const output = fs.createWriteStream(outputZipPath);
      const archive = archiver('zip', { zlib: { level: 9 } });

      output.on('close', () => {
        logger.info(`ZIP creado: ${outputZipPath} (${archive.pointer()} bytes)`);
        resolve(outputZipPath);
      });

      archive.on('error', (err) => {
        reject(err);
      });

      archive.pipe(output);
      
      // Agregar el XML al ZIP con el mismo nombre base
      const xmlFileName = path.basename(xmlPath);
      archive.file(xmlPath, { name: xmlFileName });
      
      archive.finalize();
    });
  } catch (error) {
    logger.error(`Error al crear ZIP: ${error.message}`);
    throw error;
  }
}

/**
 * Convierte archivo a Base64
 */
export async function convertirABase64(filePath) {
  try {
    const fileBuffer = await fsPromises.readFile(filePath);
    return fileBuffer.toString('base64');
  } catch (error) {
    logger.error(`Error al convertir a Base64: ${error.message}`);
    throw error;
  }
}

/**
 * Decodifica Base64 y guarda archivo
 */
export async function decodificarBase64(base64Content, outputPath) {
  try {
    const buffer = Buffer.from(base64Content, 'base64');
    await fsPromises.writeFile(outputPath, buffer);
    logger.info(`Archivo decodificado guardado en: ${outputPath}`);
    return outputPath;
  } catch (error) {
    logger.error(`Error al decodificar Base64: ${error.message}`);
    throw error;
  }
}

/**
 * Extrae archivo ZIP
 */
export async function extraerZIP(zipPath, outputDir) {
  try {
    const unzipper = await import('unzipper');
    
    return new Promise((resolve, reject) => {
      fs.createReadStream(zipPath)
        .pipe(unzipper.Extract({ path: outputDir }))
        .on('close', () => {
          logger.info(`ZIP extraído en: ${outputDir}`);
          resolve(outputDir);
        })
        .on('error', reject);
    });
  } catch (error) {
    logger.error(`Error al extraer ZIP: ${error.message}`);
    throw error;
  }
}

/**
 * Genera nombre de archivo según estándar SUNAT
 */
export function generarNombreArchivo(ruc, tipoDoc, serie, correlativo) {
  const corrPadded = String(correlativo).padStart(8, '0');
  return `R-${ruc}-${tipoDoc}-${serie}-${corrPadded}`;
}

export default {
  crearZIP,
  convertirABase64,
  decodificarBase64,
  extraerZIP,
  generarNombreArchivo
};
