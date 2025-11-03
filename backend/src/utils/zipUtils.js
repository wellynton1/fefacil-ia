import archiver from 'archiver';
import unzipper from 'unzipper';
import fs from 'fs';
import path from 'path';
import { promisify } from 'util';

const writeFile = promisify(fs.writeFile);
const readFile = promisify(fs.readFile);

/**
 * Crea un archivo ZIP con el contenido XML
 * @param {string} xmlContent - Contenido XML
 * @param {string} nombreArchivo - Nombre del archivo (sin extensión)
 * @returns {Promise<Buffer>} Buffer del ZIP
 */
export async function crearZIP(xmlContent, nombreArchivo) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    const archive = archiver('zip', { zlib: { level: 9 } });

    archive.on('data', (chunk) => chunks.push(chunk));
    archive.on('end', () => resolve(Buffer.concat(chunks)));
    archive.on('error', reject);

    // Agregar el XML al ZIP
    archive.append(xmlContent, { name: `${nombreArchivo}.xml` });
    archive.finalize();
  });
}

/**
 * Extrae contenido de un archivo ZIP
 * @param {Buffer} zipBuffer - Buffer del archivo ZIP
 * @returns {Promise<Object>} Objeto con archivos extraídos
 */
export async function extraerZIP(zipBuffer) {
  return new Promise((resolve, reject) => {
    const files = {};
    
    const stream = require('stream');
    const bufferStream = new stream.PassThrough();
    bufferStream.end(zipBuffer);

    bufferStream
      .pipe(unzipper.Parse())
      .on('entry', async (entry) => {
        const fileName = entry.path;
        const content = await entry.buffer();
        files[fileName] = content.toString('utf-8');
      })
      .on('finish', () => resolve(files))
      .on('error', reject);
  });
}

/**
 * Convierte buffer a base64
 */
export function bufferABase64(buffer) {
  return buffer.toString('base64');
}

/**
 * Convierte base64 a buffer
 */
export function base64ABuffer(base64String) {
  return Buffer.from(base64String, 'base64');
}

/**
 * Guarda ZIP en disco
 */
export async function guardarZIP(zipBuffer, rutaDestino) {
  await writeFile(rutaDestino, zipBuffer);
}

/**
 * Lee ZIP desde disco
 */
export async function leerZIP(rutaArchivo) {
  const buffer = await readFile(rutaArchivo);
  return buffer;
}
