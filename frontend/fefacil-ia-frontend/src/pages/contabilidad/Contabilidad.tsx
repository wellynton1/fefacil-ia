import { useState } from 'react';
import { BookOpen, FileBarChart, TrendingUp } from 'lucide-react';
import LibroVentas from '../../components/contable/LibroVentas';
import Balance from '../../components/contable/Balance';
import EstadoResultados from '../../components/contable/EstadoResultados';

export default function Contabilidad() {
  const [seccionActiva, setSeccionActiva] = useState<'libro' | 'balance' | 'estado'>('libro');

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Contabilidad</h1>
          <p className="text-gray-600 mt-2">Registros contables y reportes financieros</p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <div className="flex">
              <button
                onClick={() => setSeccionActiva('libro')}
                className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
                  seccionActiva === 'libro'
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <BookOpen className="w-5 h-5" />
                Libro de Ventas
              </button>
              <button
                onClick={() => setSeccionActiva('balance')}
                className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
                  seccionActiva === 'balance'
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <FileBarChart className="w-5 h-5" />
                Balance de Comprobación
              </button>
              <button
                onClick={() => setSeccionActiva('estado')}
                className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
                  seccionActiva === 'estado'
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <TrendingUp className="w-5 h-5" />
                Estado de Resultados
              </button>
            </div>
          </div>

          {/* Contenido */}
          <div className="p-6">
            {seccionActiva === 'libro' && <LibroVentas />}
            {seccionActiva === 'balance' && <Balance />}
            {seccionActiva === 'estado' && <EstadoResultados />}
          </div>
        </div>
      </div>
    </div>
  );
}
