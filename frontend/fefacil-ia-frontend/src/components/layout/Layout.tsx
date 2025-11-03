import { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, FileText, BookOpen, Sparkles, LogOut, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface Props {
  children: ReactNode;
}

export default function Layout({ children }: Props) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = () => {
    // Limpiar el estado de autenticación
    logout();
    // Redirigir al login con replace para evitar volver atrás
    navigate('/login', { replace: true });
  };

  const navItems = [
    { path: '/', label: 'Dashboard', icon: Home },
    { path: '/facturacion', label: 'Facturación', icon: FileText },
    { path: '/contabilidad', label: 'Contabilidad', icon: BookOpen },
    { path: '/asistente-ia', label: 'Asistente IA', icon: Sparkles },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-blue-600">FEFACIL IA</h1>
              <p className="text-sm text-gray-600">Sistema de Facturación Electrónica</p>
            </div>
            <nav className="flex items-center gap-6">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                      isActive(item.path)
                        ? 'bg-blue-100 text-blue-700 font-medium'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {item.label}
                  </Link>
                );
              })}
              
              {/* User Info and Logout */}
              <div className="flex items-center gap-4 ml-4 pl-4 border-l border-gray-300">
                <div className="flex items-center gap-2 text-gray-700">
                  <User className="w-5 h-5 text-gray-500" />
                  <span className="text-sm font-medium">{user?.nombre_completo}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors"
                  title="Cerrar sesión"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="text-sm">Salir</span>
                </button>
              </div>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main>{children}</main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="text-center text-sm text-gray-600">
            <p>FEFACIL IA v3.0 - Sistema de Facturación Electrónica con Asistente IA</p>
            <p className="mt-1">Desarrollado por MiniMax Agent - 2025</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
