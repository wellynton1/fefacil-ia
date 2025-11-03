import apiClient from './api';

interface LoginData {
  email: string;
  password: string;
}

interface RegisterData {
  email: string;
  password: string;
  nombre_completo: string;
  empresa_id: string;
}

interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    nombre_completo: string;
    empresa_id: string;
  };
}

export const authService = {
  /**
   * Inicia sesión con email y contraseña
   */
  login: async (data: LoginData): Promise<AuthResponse> => {
    const response = await apiClient.post('/auth/login', data);
    return response.data;
  },

  /**
   * Registra un nuevo usuario
   */
  register: async (data: RegisterData): Promise<AuthResponse> => {
    const response = await apiClient.post('/auth/register', data);
    return response.data;
  },

  /**
   * Obtiene información del usuario actual
   */
  me: async (): Promise<AuthResponse['user']> => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },

  /**
   * Cierra sesión limpiando el almacenamiento local
   */
  logout: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
  }
};

export default authService;
