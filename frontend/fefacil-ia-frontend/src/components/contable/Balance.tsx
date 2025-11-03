import { useState } from 'react';
import { contabilidadService } from '../../services/api';

export default function Balance() {
  const [periodo, setPeriodo] = useState({
    fecha_inicio: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
    fecha_fin: new Date().toISOString().split('T')[0]
  });
  const [balance, setBalance] = useState([]);
  const [cargando, setCargando] = useState(false);

  const cargarBalance = async () => {
    try {
      setCargando(true);
      const res = await contabilidadService.balance({
        empresa_id: 'default',
        ...periodo
      });
      setBalance(res.data.balance || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setCargando(false);
    }
  };

  const calcularTotales = () => {
    return balance.reduce(
      (acc, item: any) => ({
        debe: acc.debe + (item.totalDebe || 0),
        haber: acc.haber + (item.totalHaber || 0)
      }),
      { debe: 0, haber: 0 }
    );
  };

  const totales = calcularTotales();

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
            onClick={cargarBalance}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Generar Balance
          </button>
        </div>
      </div>

      {cargando ? (
        <p className="text-center py-8">Cargando...</p>
      ) : balance.length === 0 ? (
        <p className="text-center text-gray-600 py-8">No hay movimientos en este período</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">Cuenta</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">Descripción</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700">Debe</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700">Haber</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700">Saldo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {balance.map((item: any, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-mono">{item.cuenta}</td>
                  <td className="px-4 py-3 text-sm">{item.descripcion}</td>
                  <td className="px-4 py-3 text-sm text-right">{item.totalDebe.toFixed(2)}</td>
                  <td className="px-4 py-3 text-sm text-right">{item.totalHaber.toFixed(2)}</td>
                  <td className={`px-4 py-3 text-sm text-right font-medium ${
                    item.saldo >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {item.saldo.toFixed(2)}
                  </td>
                </tr>
              ))}
              <tr className="bg-gray-100 font-bold">
                <td colSpan={2} className="px-4 py-3 text-sm">TOTALES</td>
                <td className="px-4 py-3 text-sm text-right">{totales.debe.toFixed(2)}</td>
                <td className="px-4 py-3 text-sm text-right">{totales.haber.toFixed(2)}</td>
                <td className="px-4 py-3 text-sm text-right">{(totales.debe - totales.haber).toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
