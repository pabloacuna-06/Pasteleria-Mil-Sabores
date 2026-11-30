import { useEffect, useState } from 'react';
import { obtenerSesion } from '../services/authService.js';

export default function useSesion() {
  const [sesion, setSesion] = useState(obtenerSesion);

  useEffect(() => {
    const actualizar = () => setSesion(obtenerSesion());
    window.addEventListener('sesion-cambiada', actualizar);
    window.addEventListener('storage', actualizar);
    actualizar();
    return () => {
      window.removeEventListener('sesion-cambiada', actualizar);
      window.removeEventListener('storage', actualizar);
    };
  }, []);

  return sesion;
}
