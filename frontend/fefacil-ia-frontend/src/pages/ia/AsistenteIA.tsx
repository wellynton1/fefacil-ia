import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import { iaService } from '../../services/api';

interface Mensaje {
  rol: 'usuario' | 'asistente';
  contenido: string;
  timestamp: Date;
}

export default function AsistenteIA() {
  const [mensajes, setMensajes] = useState<Mensaje[]>([
    {
      rol: 'asistente',
      contenido: 'Hola, soy FEFACIL Assistant, tu asistente de facturación electrónica y tributación. ¿En qué puedo ayudarte hoy?',
      timestamp: new Date()
    }
  ]);
  const [mensajeActual, setMensajeActual] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [estadoIA, setEstadoIA] = useState({ disponible: false, proveedor: '', modelo: '' });
  const mensajesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    cargarEstadoIA();
  }, []);

  useEffect(() => {
    mensajesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensajes]);

  const cargarEstadoIA = async () => {
    try {
      const res = await iaService.estado();
      setEstadoIA(res.data);
    } catch (error) {
      console.error('Error al cargar estado IA:', error);
    }
  };

  const enviarMensaje = async () => {
    if (!mensajeActual.trim() || enviando) return;

    const nuevoMensaje: Mensaje = {
      rol: 'usuario',
      contenido: mensajeActual,
      timestamp: new Date()
    };

    setMensajes(prev => [...prev, nuevoMensaje]);
    setMensajeActual('');
    setEnviando(true);

    try {
      const res = await iaService.chat(mensajeActual);
      
      if (res.data.disponible && res.data.respuesta) {
        const respuesta: Mensaje = {
          rol: 'asistente',
          contenido: res.data.respuesta,
          timestamp: new Date()
        };
        setMensajes(prev => [...prev, respuesta]);
      } else if (!res.data.disponible) {
        const respuesta: Mensaje = {
          rol: 'asistente',
          contenido: 'El asistente IA no está configurado. Por favor, configure IA_API_KEY en el servidor.',
          timestamp: new Date()
        };
        setMensajes(prev => [...prev, respuesta]);
      }
    } catch (error: any) {
      const errorMsg: Mensaje = {
        rol: 'asistente',
        contenido: `Error al comunicarme con el asistente: ${error.response?.data?.error || error.message}`,
        timestamp: new Date()
      };
      setMensajes(prev => [...prev, errorMsg]);
    } finally {
      setEnviando(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      enviarMensaje();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Sparkles className="w-8 h-8 text-purple-600" />
            <h1 className="text-3xl font-bold text-gray-900">FEFACIL Assistant</h1>
          </div>
          <p className="text-gray-600">Asistente Inteligente de Facturación y Tributación</p>
          {estadoIA.disponible && (
            <p className="text-sm text-purple-600 mt-2">
              Powered by {estadoIA.proveedor} - {estadoIA.modelo}
            </p>
          )}
        </div>

        {/* Chat Container */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Mensajes */}
          <div className="h-[500px] overflow-y-auto p-6 space-y-4">
            {mensajes.map((mensaje, index) => (
              <div
                key={index}
                className={`flex items-start gap-3 ${
                  mensaje.rol === 'usuario' ? 'justify-end' : 'justify-start'
                }`}
              >
                {mensaje.rol === 'asistente' && (
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                    <Bot className="w-5 h-5 text-purple-600" />
                  </div>
                )}
                <div
                  className={`max-w-[70%] rounded-lg p-4 ${
                    mensaje.rol === 'usuario'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{mensaje.contenido}</p>
                  <p className={`text-xs mt-2 ${
                    mensaje.rol === 'usuario' ? 'text-blue-100' : 'text-gray-500'
                  }`}>
                    {mensaje.timestamp.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                {mensaje.rol === 'usuario' && (
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                    <User className="w-5 h-5 text-blue-600" />
                  </div>
                )}
              </div>
            ))}
            {enviando && (
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-purple-600" />
                </div>
                <div className="bg-gray-100 rounded-lg p-4">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={mensajesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t border-gray-200 p-4">
            <div className="flex gap-2">
              <textarea
                value={mensajeActual}
                onChange={(e) => setMensajeActual(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Escribe tu consulta aquí..."
                className="flex-1 resize-none border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                rows={2}
                disabled={enviando}
              />
              <button
                onClick={enviarMensaje}
                disabled={!mensajeActual.trim() || enviando}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Send className="w-5 h-5" />
                Enviar
              </button>
            </div>
          </div>
        </div>

        {/* Sugerencias */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => setMensajeActual('¿Cuáles son las obligaciones tributarias de este mes?')}
            className="p-4 bg-white rounded-lg shadow hover:shadow-md transition-shadow text-left"
          >
            <p className="text-sm text-gray-600">Sugerencia:</p>
            <p className="font-medium text-gray-900">Obligaciones tributarias del mes</p>
          </button>
          <button
            onClick={() => setMensajeActual('¿Cómo puedo corregir una factura rechazada por SUNAT?')}
            className="p-4 bg-white rounded-lg shadow hover:shadow-md transition-shadow text-left"
          >
            <p className="text-sm text-gray-600">Sugerencia:</p>
            <p className="font-medium text-gray-900">Corregir factura rechazada</p>
          </button>
        </div>
      </div>
    </div>
  );
}
