import { useEffect, useState } from 'react';
import { cambiarEstadoOrden, listarOrdenes } from '../services/ordenService.js';

const ESTADOS = ['PENDIENTE', 'EN_PREPARACION', 'LISTA', 'ENTREGADA', 'CANCELADA'];

export default function GestionOrdenes({ soloLectura = false }) {
  const [ordenes, setOrdenes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controlador = new AbortController();
    listarOrdenes(controlador.signal)
      .then(setOrdenes)
      .catch((fallo) => {
        if (!controlador.signal.aborted) setError(fallo.message);
      })
      .finally(() => {
        if (!controlador.signal.aborted) setCargando(false);
      });
    return () => controlador.abort();
  }, []);

  async function cambiarEstado(id, estado) {
    setError('');
    try {
      const actualizada = await cambiarEstadoOrden(id, estado);
      setOrdenes((lista) => lista.map((orden) => orden.id === id ? actualizada : orden));
    } catch (fallo) {
      setError(fallo.message);
    }
  }

  return (
    <section>
      <h1 className="mb-3">Revisión de pedidos</h1>
      {cargando && <p role="status">Cargando pedidos…</p>}
      {error && <p className="alert alert-danger" role="alert">{error}</p>}
      {!cargando && !error && ordenes.length === 0 && <p>No hay pedidos registrados.</p>}
      {ordenes.map((orden) => (
        <article className="card mb-3" key={orden.id}>
          <div className="card-body">
            <div className="d-flex flex-wrap justify-content-between gap-3">
              <div>
                <h2 className="h5">Pedido #{orden.id} — {orden.usuario.nombre}</h2>
                <p>{orden.usuario.email}</p>
                <p>{orden.formaEntrega}: {orden.direccion}</p>
              </div>
              {soloLectura ? (
                <p>Estado: <strong>{orden.estado}</strong></p>
              ) : (
                <div>
                  <label className="form-label" htmlFor={`estado-${orden.id}`}>Estado</label>
                  <select
                    className="form-select"
                    id={`estado-${orden.id}`}
                    value={orden.estado}
                    onChange={(evento) => cambiarEstado(orden.id, evento.target.value)}
                  >
                    {ESTADOS.map((estado) => <option key={estado} value={estado}>{estado}</option>)}
                  </select>
                </div>
              )}
            </div>
            <ul>
              {orden.detalles.map((detalle) => (
                <li key={detalle.id}>{detalle.nombreProducto} x {detalle.cantidad} — ${detalle.subtotal.toLocaleString('es-CL')}</li>
              ))}
            </ul>
            <p className="fw-bold mb-0">Total: ${orden.total.toLocaleString('es-CL')}</p>
          </div>
        </article>
      ))}
    </section>
  );
}
