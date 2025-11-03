import supabase from '../config/supabase.js';
import logger from '../utils/logger.js';
import moment from 'moment';

/**
 * Plan contable base para Perú (simplificado)
 */
const PLAN_CONTABLE = {
  '10': 'Efectivo y Equivalentes de Efectivo',
  '12': 'Cuentas por Cobrar Comerciales',
  '40': 'Tributos por Pagar',
  '4011': 'IGV por Pagar',
  '42': 'Cuentas por Pagar Comerciales',
  '60': 'Compras',
  '70': 'Ventas',
  '121': 'Facturas por Cobrar'
};

/**
 * Genera asiento contable automático para un documento
 */
export async function generarAsientoContable(documentoId, empresaId) {
  try {
    // Obtener datos del documento
    const { data: documento, error: docError } = await supabase
      .from('documentos')
      .select('*')
      .eq('id', documentoId)
      .single();

    if (docError || !documento) {
      throw new Error('Documento no encontrado');
    }

    const asientos = [];

    // Según el tipo de documento, generar asientos
    if (documento.tipo_documento === '01' || documento.tipo_documento === '03') {
      // Factura o Boleta - Registro de venta
      asientos.push(
        {
          empresa_id: empresaId,
          documento_id: documentoId,
          numero_asiento: generarNumeroAsiento(),
          fecha_asiento: documento.fecha_emision,
          glosa: `${documento.tipo_documento === '01' ? 'Factura' : 'Boleta'} ${documento.serie}-${String(documento.correlativo).padStart(8, '0')}`,
          tipo_asiento: 'ventas',
          debe: documento.importe_total,
          haber: 0,
          cuenta: '121', // Facturas por Cobrar
          descripcion_cuenta: 'Facturas por Cobrar'
        },
        {
          empresa_id: empresaId,
          documento_id: documentoId,
          numero_asiento: generarNumeroAsiento(),
          fecha_asiento: documento.fecha_emision,
          glosa: `${documento.tipo_documento === '01' ? 'Factura' : 'Boleta'} ${documento.serie}-${String(documento.correlativo).padStart(8, '0')}`,
          tipo_asiento: 'ventas',
          debe: 0,
          haber: documento.importe_total - documento.suma_igv,
          cuenta: '70', // Ventas
          descripcion_cuenta: 'Ventas'
        },
        {
          empresa_id: empresaId,
          documento_id: documentoId,
          numero_asiento: generarNumeroAsiento(),
          fecha_asiento: documento.fecha_emision,
          glosa: `IGV ${documento.serie}-${String(documento.correlativo).padStart(8, '0')}`,
          tipo_asiento: 'ventas',
          debe: 0,
          haber: documento.suma_igv,
          cuenta: '4011', // IGV por Pagar
          descripcion_cuenta: 'IGV por Pagar'
        }
      );
    } else if (documento.tipo_documento === '07') {
      // Nota de Crédito - Reversa de venta
      asientos.push(
        {
          empresa_id: empresaId,
          documento_id: documentoId,
          numero_asiento: generarNumeroAsiento(),
          fecha_asiento: documento.fecha_emision,
          glosa: `Nota Crédito ${documento.serie}-${String(documento.correlativo).padStart(8, '0')}`,
          tipo_asiento: 'ventas',
          debe: 0,
          haber: documento.importe_total,
          cuenta: '121', // Facturas por Cobrar
          descripcion_cuenta: 'Facturas por Cobrar'
        },
        {
          empresa_id: empresaId,
          documento_id: documentoId,
          numero_asiento: generarNumeroAsiento(),
          fecha_asiento: documento.fecha_emision,
          glosa: `Nota Crédito ${documento.serie}-${String(documento.correlativo).padStart(8, '0')}`,
          tipo_asiento: 'ventas',
          debe: documento.importe_total - documento.suma_igv,
          haber: 0,
          cuenta: '70', // Ventas
          descripcion_cuenta: 'Ventas'
        },
        {
          empresa_id: empresaId,
          documento_id: documentoId,
          numero_asiento: generarNumeroAsiento(),
          fecha_asiento: documento.fecha_emision,
          glosa: `IGV NC ${documento.serie}-${String(documento.correlativo).padStart(8, '0')}`,
          tipo_asiento: 'ventas',
          debe: documento.suma_igv,
          haber: 0,
          cuenta: '4011', // IGV por Pagar
          descripcion_cuenta: 'IGV por Pagar'
        }
      );
    }

    // Insertar asientos en la base de datos
    const { data: asientosCreados, error: asientosError } = await supabase
      .from('asientos_contables')
      .insert(asientos)
      .select();

    if (asientosError) {
      logger.error(`Error al crear asientos: ${asientosError.message}`);
      throw asientosError;
    }

    logger.info(`Asientos contables generados para documento ${documentoId}`);

    return asientosCreados;

  } catch (error) {
    logger.error(`Error al generar asiento contable: ${error.message}`);
    throw error;
  }
}

/**
 * Genera número de asiento secuencial
 */
function generarNumeroAsiento() {
  const fecha = moment().format('YYYYMMDD');
  const random = Math.floor(Math.random() * 10000);
  return `AST-${fecha}-${random}`;
}

/**
 * Obtiene libro de ventas del período
 */
export async function obtenerLibroVentas(empresaId, fechaInicio, fechaFin) {
  try {
    const { data, error } = await supabase
      .from('documentos')
      .select('*')
      .eq('empresa_id', empresaId)
      .gte('fecha_emision', fechaInicio)
      .lte('fecha_emision', fechaFin)
      .in('tipo_documento', ['01', '03', '07', '08'])
      .order('fecha_emision', { ascending: true });

    if (error) throw error;

    return data;

  } catch (error) {
    logger.error(`Error al obtener libro de ventas: ${error.message}`);
    throw error;
  }
}

/**
 * Obtiene balance de comprobación
 */
export async function obtenerBalanceComprobacion(empresaId, fechaInicio, fechaFin) {
  try {
    const { data: asientos, error } = await supabase
      .from('asientos_contables')
      .select('*')
      .eq('empresa_id', empresaId)
      .gte('fecha_asiento', fechaInicio)
      .lte('fecha_asiento', fechaFin);

    if (error) throw error;

    // Agrupar por cuenta
    const balance = {};
    
    asientos.forEach(asiento => {
      const cuenta = asiento.cuenta || 'SIN_CUENTA';
      
      if (!balance[cuenta]) {
        balance[cuenta] = {
          cuenta,
          descripcion: asiento.descripcion_cuenta || PLAN_CONTABLE[cuenta] || 'Sin descripción',
          totalDebe: 0,
          totalHaber: 0,
          saldo: 0
        };
      }
      
      balance[cuenta].totalDebe += parseFloat(asiento.debe || 0);
      balance[cuenta].totalHaber += parseFloat(asiento.haber || 0);
      balance[cuenta].saldo = balance[cuenta].totalDebe - balance[cuenta].totalHaber;
    });

    return Object.values(balance);

  } catch (error) {
    logger.error(`Error al obtener balance: ${error.message}`);
    throw error;
  }
}

/**
 * Genera reporte de estado de resultados (simplificado)
 */
export async function obtenerEstadoResultados(empresaId, fechaInicio, fechaFin) {
  try {
    const balance = await obtenerBalanceComprobacion(empresaId, fechaInicio, fechaFin);
    
    const ventas = balance.find(b => b.cuenta === '70')?.totalHaber || 0;
    const compras = balance.find(b => b.cuenta === '60')?.totalDebe || 0;
    const utilidadBruta = ventas - compras;

    return {
      periodo: { inicio: fechaInicio, fin: fechaFin },
      ventas,
      compras,
      utilidadBruta,
      utilidadNeta: utilidadBruta // Simplificado
    };

  } catch (error) {
    logger.error(`Error al generar estado de resultados: ${error.message}`);
    throw error;
  }
}

export default {
  generarAsientoContable,
  obtenerLibroVentas,
  obtenerBalanceComprobacion,
  obtenerEstadoResultados
};
