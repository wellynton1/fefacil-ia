import { useState } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { contabilidadService } from '../../services/api';

export default function EstadoResultados() {
  const [periodo, setPeriodo] = useState({
    fecha_inicio: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
    fecha_fin: new Date().toISOString().split('T')[0]
  });
  const [estado, setEstado] = useState<any>(null);
  const [cargando, setCargando] = useState(false);

  const cargarEstado = async () => {
    try {
      setCargando(true);
      const res = await contabilidadService.estadoResultados({
        empresa_id: 'default',
        ...periodo
      });
      setEstado(res.data.estadoResultados);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div>
      <div className="flex gap-4 mb-6">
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
            onClick={cargarEstado}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Generar Estado
          </button>
        </div>
      </div>

      {cargando ? (
        <p className="text-center py-8">Cargando...</p>
      ) : !estado ? (
        <p className="text-center text-gray-600 py-8">Seleccione un período y genere el estado</p>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-6">
            Estado de Resultados
            <span className="text-sm font-normal text-gray-600 ml-3">
              {new Date(estado.periodo.inicio).toLocaleDateString('es-PE')} - {new Date(estado.periodo.fin).toLocaleDateString('es-PE')}
            </span>
          </h3>

          <div className="space-y-4">
            <div className="flex justify-between items-center py-3 border-b border-gray-200">
              <span className="font-medium text-gray-700">Ventas</span>
              <span className="text-lg font-semibold text-green-600">
                S/ {estado.ventas.toFixed(2)}
              </span>
            </div>

            <div className="flex justify-between items-center py-3 border-b border-gray-200">
              <span className="font-medium text-gray-700">Compras</span>
              <span className="text-lg font-semibold text-red-600">
                S/ {estado.compras.toFixed(2)}
              </span>
            </div>

            <div className="flex justify-between items-center py-3 border-b border-gray-200">
              <span className="font-bold text-gray-900">Utilidad Bruta</span>
              <span className={`text-xl font-bold ${estado.utilidadBruta >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                S/ {estado.utilidadBruta.toFixed(2)}
              </span>
            </div>

            <div className="flex justify-between items-center py-4 bg-gray-50 rounded-lg px-4">
              <div className="flex items-center gap-2">
                {estado.utilidadNeta >= 0 ? (
                  <TrendingUp className="w-6 h-6 text-green-600" />
                ) : (
                  <TrendingDown className="w-6 h-6 text-red-600" />
                )}
                <span className="font-bold text-gray-900">Utilidad Neta</span>
              </div>
              <span className={`text-2xl font-bold ${estado.utilidadNeta >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                S/ {estado.utilidadNeta.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
