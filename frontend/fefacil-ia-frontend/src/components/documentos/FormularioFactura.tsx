import { useState } from 'react';
import { Plus, Minus, Save, AlertCircle } from 'lucide-react';
import { documentosService } from '../../services/api';

interface Props {
  onGuardado: () => void;
}

interface Item {
  codigo: string;
  descripcion: string;
  cantidad: number;
  valorUnitario: number;
  unidadMedida: string;
}

export default function FormularioFactura({ onGuardado }: Props) {
  const [tipoDocumento, setTipoDocumento] = useState('01');
  const [serie, setSerie] = useState('F001');
  const [items, setItems] = useState<Item[]>([
    { codigo: '', descripcion: '', cantidad: 1, valorUnitario: 0, unidadMedida: 'NIU' }
  ]);
  const [cliente, setCliente] = useState({
    tipoDocumento: '6',
    numeroDocumento: '',
    razonSocial: '',
    direccion: ''
  });
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  const agregarItem = () => {
    setItems([...items, { codigo: '', descripcion: '', cantidad: 1, valorUnitario: 0, unidadMedida: 'NIU' }]);
  };

  const eliminarItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const actualizarItem = (index: number, campo: string, valor: any) => {
    const nuevosItems = [...items];
    (nuevosItems[index] as any)[campo] = valor;
    setItems(nuevosItems);
  };

  const calcularTotal = () => {
    const subtotal = items.reduce((sum, item) => sum + (item.cantidad * item.valorUnitario), 0);
    const igv = subtotal * 0.18;
    const total = subtotal + igv;
    return { subtotal, igv, total };
  };

  const enviarDocumento = async () => {
    setError('');
    setEnviando(true);

    try {
      // Validaciones básicas
      if (!cliente.numeroDocumento || !cliente.razonSocial) {
        throw new Error('Complete los datos del cliente');
      }

      if (items.some(i => !i.descripcion || i.cantidad <= 0 || i.valorUnitario <= 0)) {
        throw new Error('Complete todos los items correctamente');
      }

      const datos = {
        empresa_id: 'default', // TODO: Obtener de contexto de usuario
        tipo_documento: tipoDocumento,
        serie,
        correlativo: Math.floor(Math.random() * 1000) + 1, // TODO: Obtener del servidor
        fecha_emision: new Date().toISOString().split('T')[0],
        hora_emision: new Date().toTimeString().split(' ')[0],
        tipo_moneda: 'PEN',
        emisor: {
          ruc: '20123456789', // TODO: Obtener de configuración
          razonSocial: 'EMPRESA DEMO SAC',
          nombreComercial: 'EMPRESA DEMO',
          direccion: 'AV PRINCIPAL 123',
          ubigeo: '150101'
        },
        cliente: {
          tipoDocumento: cliente.tipoDocumento,
          numeroDocumento: cliente.numeroDocumento,
          razonSocial: cliente.razonSocial,
          direccion: cliente.direccion || '-'
        },
        items: items.map(item => ({
          codigo: item.codigo || 'PROD001',
          descripcion: item.descripcion,
          cantidad: item.cantidad,
          valorUnitario: item.valorUnitario,
          unidadMedida: item.unidadMedida,
          tipoAfectacion: '10'
        }))
      };

      const respuesta = await documentosService.crear(datos);

      if (respuesta.data.success) {
        alert('Documento enviado a SUNAT exitosamente');
        onGuardado();
      } else {
        throw new Error(respuesta.data.error || 'Error al enviar documento');
      }

    } catch (err: any) {
      setError(err.message || 'Error al procesar el documento');
      console.error('Error:', err);
    } finally {
      setEnviando(false);
    }
  };

  const totales = calcularTotal();

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Nuevo Documento</h2>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-800">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}

      {/* Tipo de documento y serie */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de Documento</label>
          <select
            value={tipoDocumento}
            onChange={(e) => setTipoDocumento(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-600 focus:border-transparent"
          >
            <option value="01">Factura Electrónica</option>
            <option value="03">Boleta de Venta</option>
            <option value="07">Nota de Crédito</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Serie</label>
          <input
            type="text"
            value={serie}
            onChange={(e) => setSerie(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-600 focus:border-transparent"
          />
        </div>
      </div>

      {/* Datos del cliente */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Datos del Cliente</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tipo Doc.</label>
            <select
              value={cliente.tipoDocumento}
              onChange={(e) => setCliente({ ...cliente, tipoDocumento: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-4 py-2"
            >
              <option value="6">RUC</option>
              <option value="1">DNI</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Número</label>
            <input
              type="text"
              value={cliente.numeroDocumento}
              onChange={(e) => setCliente({ ...cliente, numeroDocumento: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-4 py-2"
              maxLength={cliente.tipoDocumento === '6' ? 11 : 8}
            />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Razón Social</label>
            <input
              type="text"
              value={cliente.razonSocial}
              onChange={(e) => setCliente({ ...cliente, razonSocial: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-4 py-2"
            />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Dirección</label>
            <input
              type="text"
              value={cliente.direccion}
              onChange={(e) => setCliente({ ...cliente, direccion: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-4 py-2"
            />
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Items</h3>
          <button
            onClick={agregarItem}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            <Plus className="w-4 h-4" />
            Agregar Item
          </button>
        </div>

        <div className="space-y-4">
          {items.map((item, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4">
              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-3">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Descripción</label>
                  <input
                    type="text"
                    value={item.descripcion}
                    onChange={(e) => actualizarItem(index, 'descripcion', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Código</label>
                  <input
                    type="text"
                    value={item.codigo}
                    onChange={(e) => actualizarItem(index, 'codigo', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Cantidad</label>
                  <input
                    type="number"
                    value={item.cantidad}
                    onChange={(e) => actualizarItem(index, 'cantidad', parseFloat(e.target.value))}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2"
                    min="0"
                    step="0.01"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Valor Unit.</label>
                  <input
                    type="number"
                    value={item.valorUnitario}
                    onChange={(e) => actualizarItem(index, 'valorUnitario', parseFloat(e.target.value))}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2"
                    min="0"
                    step="0.01"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Subtotal</label>
                  <div className="border border-gray-300 rounded-lg px-4 py-2 bg-gray-50">
                    S/ {(item.cantidad * item.valorUnitario).toFixed(2)}
                  </div>
                </div>
                <div className="col-span-1 flex items-end">
                  <button
                    onClick={() => eliminarItem(index)}
                    disabled={items.length === 1}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-30"
                  >
                    <Minus className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Totales */}
      <div className="bg-gray-50 rounded-lg p-6 mb-6">
        <div className="space-y-2">
          <div className="flex justify-between text-gray-700">
            <span>Subtotal:</span>
            <span className="font-medium">S/ {totales.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-gray-700">
            <span>IGV (18%):</span>
            <span className="font-medium">S/ {totales.igv.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-xl font-bold text-gray-900 pt-2 border-t border-gray-200">
            <span>TOTAL:</span>
            <span>S/ {totales.total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Botones */}
      <div className="flex justify-end gap-4">
        <button
          onClick={onGuardado}
          className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
        >
          Cancelar
        </button>
        <button
          onClick={enviarDocumento}
          disabled={enviando}
          className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300"
        >
          <Save className="w-5 h-5" />
          {enviando ? 'Enviando...' : 'Enviar a SUNAT'}
        </button>
      </div>
    </div>
  );
}
