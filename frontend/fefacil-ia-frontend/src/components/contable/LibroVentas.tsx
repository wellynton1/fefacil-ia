import { useState } from 'react';
import { Download, AlertCircle } from 'lucide-react';
import { contabilidadService } from '../../services/api';

export default function LibroVentas() {
  const [periodo, setPeriodo] = useState({
    fecha_inicio: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    fecha_fin: new Date().toISOString().split('T')[0]
  });
  const [registros, setRegistros] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargarLibro = async () => {
    try {
      setError(null);
      setCargando(true);
      const res = await contabilidadService.libroVentas({
        empresa_id: 'default', // TODO: Obtener de contexto
        ...periodo
      });
      setRegistros(res.data.registros || []);
    } catch (error: any) {
      console.error('Error al cargar libro de ventas:', error);
      const mensajeError = error.response?.data?.error || error.message || 'Error al cargar el libro de ventas';
      setError(mensajeError);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Fecha Inicio</label>
            <input
              type="date"
              value={periodo.fecha_inicio}
              onChange={(e) => setPeriodo({ ...periodo, fecha_inicio: e.target.value })}
              className="border border-gray-300 rounded-lg px-4 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Fecha Fin</label>
            <input
              type="date"
              value={periodo.fecha_fin}
              onChange={(e) => setPeriodo({ ...periodo, fecha_fin: e.target.value })}
              className="border border-gray-300 rounded-lg px-4 py-2"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={cargarLibro}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Consultar
            </button>
          </div>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
          <Download className="w-4 h-4" />
          Exportar Excel
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2 text-red-800">
            <AlertCircle className="w-5 h-5" />
            {error}
          </div>
          <button
            onClick={cargarLibro}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
          >
            Reintentar
          </button>
        </div>
      )}

      {cargando ? (
        <p className="text-center text-gray-600 py-8">Cargando...</p>
      ) : registros.length === 0 ? (
        <p className="text-center text-gray-600 py-8">No hay registros en este período</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">Fecha</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">Tipo</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">Serie-Número</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">Cliente</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700">Base Imponible</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700">IGV</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {registros.map((reg: any, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm">{new Date(reg.fecha_emision).toLocaleDateString('es-PE')}</td>
                  <td className="px-4 py-3 text-sm">{reg.tipo_documento === '01' ? 'FAC' : 'BOL'}</td>
                  <td className="px-4 py-3 text-sm">{reg.serie}-{String(reg.correlativo).padStart(8, '0')}</td>
                  <td className="px-4 py-3 text-sm">{reg.cliente_razon_social}</td>
                  <td className="px-4 py-3 text-sm text-right">{(reg.importe_total - reg.suma_igv).toFixed(2)}</td>
                  <td className="px-4 py-3 text-sm text-right">{reg.suma_igv.toFixed(2)}</td>
                  <td className="px-4 py-3 text-sm text-right font-medium">{reg.importe_total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
