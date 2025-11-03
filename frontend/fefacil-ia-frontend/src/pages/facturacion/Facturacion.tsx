import { useState } from 'react';
import { Plus, Search, FileText } from 'lucide-react';
import FormularioFactura from '../../components/documentos/FormularioFactura';
import ListaDocumentos from '../../components/documentos/ListaDocumentos';

export default function Facturacion() {
  const [vistaActual, setVistaActual] = useState<'lista' | 'nuevo'>('lista');

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Facturación Electrónica</h1>
            <p className="text-gray-600 mt-2">Gestión de facturas, boletas y notas</p>
          </div>
          <button
            onClick={() => setVistaActual(vistaActual === 'lista' ? 'nuevo' : 'lista')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            {vistaActual === 'lista' ? (
              <>
                <Plus className="w-5 h-5" />
                Nuevo Documento
              </>
            ) : (
              <>
                <FileText className="w-5 h-5" />
                Ver Lista
              </>
            )}
          </button>
        </div>

        {/* Contenido */}
        {vistaActual === 'lista' ? (
          <ListaDocumentos />
        ) : (
          <FormularioFactura onGuardado={() => setVistaActual('lista')} />
        )}
      </div>
    </div>
  );
}
