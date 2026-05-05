import { Navigate } from 'react-router-dom';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole: 'resident' | 'admin';
  currentRole: 'resident' | 'admin';
}

export function ProtectedRoute({ children, requiredRole, currentRole }: ProtectedRouteProps) {
  if (currentRole !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
