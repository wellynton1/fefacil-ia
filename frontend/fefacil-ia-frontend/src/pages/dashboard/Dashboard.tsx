import { useState, useEffect } from 'react';
import { FileText, TrendingUp, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { documentosService, iaService } from '../../services/api';

export default function Dashboard() {
  const [estadisticas, setEstadisticas] = useState({
    totalDocumentos: 0,
    documentosAceptados: 0,
    documentosRechazados: 0,
    documentosPendientes: 0
  });
  const [documentosRecientes, setDocumentosRecientes] = useState([]);
  const [estadoIA, setEstadoIA] = useState({ disponible: false, proveedor: '' });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setError(null);
      setCargando(true);
      
      // Cargar documentos recientes
      const resDocumentos = await documentosService.listar({ limit: 10 });
      const docs = resDocumentos.data.documentos || [];
      setDocumentosRecientes(docs);

      // Calcular estadísticas
      const aceptados = docs.filter((d: any) => d.estado === 'aceptado').length;
      const rechazados = docs.filter((d: any) => d.estado === 'rechazado').length;
      const pendientes = docs.filter((d: any) => d.estado === 'pendiente' || d.estado === 'enviado').length;

      setEstadisticas({
        totalDocumentos: docs.length,
        documentosAceptados: aceptados,
        documentosRechazados: rechazados,
        documentosPendientes: pendientes
      });

      // Verificar estado de IA
      try {
        const resIA = await iaService.estado();
        setEstadoIA(resIA.data);
      } catch (iaError) {
        // Si falla el servicio de IA, continuar sin él
        console.warn('Servicio de IA no disponible:', iaError);
        setEstadoIA({ disponible: false, proveedor: '' });
      }

    } catch (error: any) {
      console.error('Error al cargar datos:', error);
      const mensajeError = error.response?.data?.error || error.message || 'Error al cargar los datos del dashboard';
      setError(mensajeError);
    } finally {
      setCargando(false);
    }
  };

  if (cargando) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <Clock className="w-12 h-12 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 mx-auto mb-4 text-red-600" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Error al cargar el Dashboard</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={cargarDatos}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard FEFACIL IA</h1>
          <p className="text-gray-600 mt-2">Sistema de Facturación Electrónica con Asistente IA</p>
        </div>

        {/* Tarjetas de estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Total Documentos</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{estadisticas.totalDocumentos}</p>
              </div>
              <FileText className="w-12 h-12 text-blue-600 opacity-20" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Aceptados</p>
                <p className="text-3xl font-bold text-green-600 mt-2">{estadisticas.documentosAceptados}</p>
              </div>
              <CheckCircle className="w-12 h-12 text-green-600 opacity-20" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Rechazados</p>
                <p className="text-3xl font-bold text-red-600 mt-2">{estadisticas.documentosRechazados}</p>
              </div>
              <AlertCircle className="w-12 h-12 text-red-600 opacity-20" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Pendientes</p>
                <p className="text-3xl font-bold text-yellow-600 mt-2">{estadisticas.documentosPendientes}</p>
              </div>
              <Clock className="w-12 h-12 text-yellow-600 opacity-20" />
            </div>
          </div>
        </div>

        {/* Estado del Asistente IA */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg shadow-lg p-6 mb-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">FEFACIL Assistant</h2>
              <p className="mt-2">
                {estadoIA.disponible 
                  ? `Asistente IA activo con ${estadoIA.proveedor}` 
                  : 'Configure IA_API_KEY para habilitar el asistente'}
              </p>
            </div>
            <div className={`w-4 h-4 rounded-full ${estadoIA.disponible ? 'bg-green-400' : 'bg-gray-400'} animate-pulse`}></div>
          </div>
        </div>

        {/* Documentos recientes */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Documentos Recientes</h2>
          </div>
          <div className="p-6">
            {documentosRecientes.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No hay documentos registrados</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Tipo</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Serie-Número</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Cliente</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Monto</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Estado</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Fecha</th>
                    </tr>
                  </thead>
                  <tbody>
                    {documentosRecientes.map((doc: any) => (
                      <tr key={doc.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4 text-sm text-gray-900">
                          {doc.tipo_documento === '01' ? 'Factura' : doc.tipo_documento === '03' ? 'Boleta' : 'Nota'}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-900">{doc.serie}-{String(doc.correlativo).padStart(8, '0')}</td>
                        <td className="py-3 px-4 text-sm text-gray-700">{doc.cliente_razon_social}</td>
                        <td className="py-3 px-4 text-sm text-gray-900 font-medium">{doc.moneda} {doc.importe_total?.toFixed(2)}</td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            doc.estado === 'aceptado' ? 'bg-green-100 text-green-800' :
                            doc.estado === 'rechazado' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {doc.estado}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">{new Date(doc.fecha_emision).toLocaleDateString('es-PE')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
