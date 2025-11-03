import axios from 'axios';

// CONFIGURACIÓN DEL BACKEND
// Cambia esta URL por la URL de tu backend desplegado
const BACKEND_URL_LOCAL = 'http://localhost:4001';
const BACKEND_URL_RAILWAY = 'https://fefacil-backend-production.up.railway.app'; // URL real de Railway
const BACKEND_URL_RENDER = 'https://fefacil-backend.onrender.com'; // TODO: Cambiar por URL real

// Usar la variable de entorno VITE_API_URL si existe, sino fallback
const API_BASE_URL = import.meta.env.VITE_API_URL || 
  // Descomenta la URL que uses:
  `${BACKEND_URL_LOCAL}/api`;
//   `${BACKEND_URL_RAILWAY}/api`;
//   `${BACKEND_URL_RENDER}/api`;

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor para logging y autenticación
apiClient.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    
    // Agregar token de autenticación si existe
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    
    // Si recibimos un 401, limpiar autenticación y redirigir a login
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);

// Servicios de Empresas
export const empresasService = {
  listar: () => apiClient.get('/empresas'),
  obtener: (id: string) => apiClient.get(`/empresas/${id}`),
  crear: (data: any) => apiClient.post('/empresas', data),
  actualizar: (id: string, data: any) => apiClient.put(`/empresas/${id}`, data)
};

// Servicios de Documentos
export const documentosService = {
  listar: (params?: any) => apiClient.get('/documentos', { params }),
  obtener: (id: string) => apiClient.get(`/documentos/${id}`),
  crear: (data: any) => apiClient.post('/documentos', data)
};

// Servicios de Contabilidad
export const contabilidadService = {
  libroVentas: (params: any) => apiClient.get('/contabilidad/libro-ventas', { params }),
  balance: (params: any) => apiClient.get('/contabilidad/balance', { params }),
  estadoResultados: (params: any) => apiClient.get('/contabilidad/estado-resultados', { params }),
  asientos: (params?: any) => apiClient.get('/contabilidad/asientos', { params })
};

// Servicios de IA
export const iaService = {
  analizarDocumento: (documento: any) => apiClient.post('/ia/analizar-documento', { documento }),
  generarRecordatorios: (empresa: any, mes: string) => apiClient.post('/ia/recordatorios', { empresa, mes }),
  explicarCodigo: (codigo: string, descripcion: string) => apiClient.post('/ia/explicar-codigo', { codigo, descripcion }),
  chat: (mensaje: string, contexto?: any) => apiClient.post('/ia/chat', { mensaje, contexto }),
  detectarProblemas: (empresaId: string) => apiClient.post('/ia/detectar-problemas', { empresa_id: empresaId }),
  estado: () => apiClient.get('/ia/estado')
};

// Servicios de SUNAT y Facturación Electrónica
export const sunatService = {
  // Generar XML UBL 2.1
  generarXML: (tipoDocumento: string, datos: any) => 
    apiClient.post('/api/generar-xml', { tipoDocumento, datos }),
  
  // Enviar documento a SUNAT
  enviarSunat: (xml: string, opciones: any = {}) => 
    apiClient.post('/api/enviar-sunat', { 
      xml, 
      ambiente: 'beta',
      ruc: '20000000001',
      usuario: 'MODDATOS', 
      clave: 'MODDATOS',
      ...opciones 
    }),
  
  // Consultar estado de comprobante
  consultarComprobante: (tipo: string, serie: string, numero: string, opciones: any = {}) => 
    apiClient.get(`/api/consultar/${tipo}/${serie}/${numero}`, { 
      params: { 
        ambiente: 'beta',
        ruc: '20000000001',
        usuario: 'MODDATOS',
        clave: 'MODDATOS',
        ...opciones 
      }
    }),
  
  // Procesar CDR de SUNAT
  procesarCDR: (cdrBase64: string, documentoId: string) => 
    apiClient.post('/api/procesar-cdr', { cdrBase64, documentoId }),
  
  // Test de conectividad
  test: () => apiClient.get('/')
};

export default apiClient;
