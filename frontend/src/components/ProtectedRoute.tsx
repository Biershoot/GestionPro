import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }: { children: JSX.Element }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div className="page-loading">Cargando...</div>;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}
