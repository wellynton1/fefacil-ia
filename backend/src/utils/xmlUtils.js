import { XMLBuilder, XMLParser } from 'fast-xml-parser';

/**
 * Valida que un XML sea válido
 */
export function validarXML(xmlString) {
  try {
    const parser = new XMLParser();
    parser.parse(xmlString);
    return { valido: true };
  } catch (error) {
    return { valido: false, error: error.message };
  }
}

/**
 * Convierte objeto a XML
 */
export function objetoAXML(objeto, opciones = {}) {
  const defaultOpciones = {
    ignoreAttributes: false,
    format: true,
    indentBy: '  ',
    suppressEmptyNode: true,
    ...opciones
  };

  const builder = new XMLBuilder(defaultOpciones);
  return builder.build(objeto);
}

/**
 * Convierte XML a objeto
 */
export function xmlAObjeto(xmlString, opciones = {}) {
  const defaultOpciones = {
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    ...opciones
  };

  const parser = new XMLParser(defaultOpciones);
  return parser.parse(xmlString);
}

/**
 * Formatea número con 2 decimales
 */
export function formatearDecimal(numero) {
  return Number(numero).toFixed(2);
}

/**
 * Formatea fecha para SUNAT (YYYY-MM-DD)
 */
export function formatearFecha(fecha) {
  const d = new Date(fecha);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Formatea hora para SUNAT (HH:MM:SS)
 */
export function formatearHora(fecha = new Date()) {
  const d = new Date(fecha);
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}
