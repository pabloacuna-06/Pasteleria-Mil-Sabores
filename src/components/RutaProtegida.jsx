import { Navigate } from 'react-router-dom';
import useSesion from '../hooks/useSesion.js';

export default function RutaProtegida({ roles, children }) {
  const sesion = useSesion();

  if (!sesion) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(sesion.rol)) {
    return <Navigate to="/acceso-denegado" replace />;
  }

  return children;
}
