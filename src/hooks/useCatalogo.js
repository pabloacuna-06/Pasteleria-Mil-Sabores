import { useEffect, useState } from 'react';
import { consultarCatalogo } from '../services/catalogoService.js';

export default function useCatalogo() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controlador = new AbortController();

    consultarCatalogo(controlador.signal)
      .then((lista) => {
        if (!controlador.signal.aborted) {
          setProductos(lista);
          setCargando(false);
        }
      })
      .catch(() => {
        if (!controlador.signal.aborted) {
          setError('No se pudo cargar el catálogo de productos.');
          setCargando(false);
        }
      });

    return () => controlador.abort();
  }, []);

  return { productos, cargando, error };
}
