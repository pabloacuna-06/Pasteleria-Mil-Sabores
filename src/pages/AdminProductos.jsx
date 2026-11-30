import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { consultarProductos, eliminarProducto } from '../services/catalogoService.js';
import { obtenerSesion } from '../services/authService.js';

export default function AdminProductos() {
  const puedeEliminar = obtenerSesion()?.rol === 'ADMINISTRADOR';
  const { state } = useLocation();
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [eliminando, setEliminando] = useState(false);
  const [errorCarga, setErrorCarga] = useState('');
  const [error, setError] = useState('');
  const [exito, setExito] = useState(state?.exito ?? '');

  useEffect(() => {
    const controlador = new AbortController();

    async function cargarProductos() {
      try {
        const lista = await consultarProductos(controlador.signal);
        if (!controlador.signal.aborted) {
          setProductos(lista);
        }
      } catch {
        if (!controlador.signal.aborted) {
          setErrorCarga('No se pudieron cargar los productos.');
        }
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false);
        }
      }
    }

    cargarProductos();
    return () => controlador.abort();
  }, []);

  async function eliminar(producto) {
    if (!window.confirm(`¿Deseas eliminar "${producto.nombre}"?`)) {
      return;
    }

    setEliminando(true);
    setError('');
    setExito('');

    try {
      await eliminarProducto(producto.id);
      setProductos((lista) => lista.filter((item) => item.id !== producto.id));
      setExito('Producto eliminado correctamente.');
    } catch {
      setError('No se pudo eliminar el producto.');
    } finally {
      setEliminando(false);
    }
  }

  return (
    <section>
      <h1 className="mb-3">Administración de productos</h1>
      <Link className="btn btn-primary mb-3" to="/admin/productos/nuevo">Nuevo producto</Link>
      {cargando && <p role="status">Cargando productos…</p>}
      {eliminando && <p role="status">Eliminando producto…</p>}
      {exito && <p className="alert alert-success" role="status">{exito}</p>}
      {(errorCarga || error) && <p className="alert alert-danger" role="alert">{errorCarga || error}</p>}
      {!cargando && !errorCarga && productos.length === 0 && <p>No hay productos registrados.</p>}
      <div className="table-responsive">
        <table className="table table-striped align-middle">
          <thead>
            <tr>
              <th>Código</th>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productos.map((producto) => (
              <tr key={producto.id}>
                <td>{producto.codigo}</td>
                <td>{producto.nombre}</td>
                <td>{producto.categoria.nombre}</td>
                <td>${producto.precio.toLocaleString('es-CL')}</td>
                <td>
                  <Link className="btn btn-outline-primary btn-sm me-2" to={`/admin/productos/editar/${encodeURIComponent(producto.codigo)}`}>Editar</Link>
                  {puedeEliminar && (
                    <button className="btn btn-outline-danger btn-sm" type="button" disabled={eliminando} onClick={() => eliminar(producto)}>Eliminar</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
