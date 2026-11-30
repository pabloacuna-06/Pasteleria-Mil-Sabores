import { useEffect, useState } from 'react';
import { listarMisOrdenes } from '../services/ordenService.js';

export default function MisOrdenes() {
  const [ordenes, setOrdenes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controlador = new AbortController();
    listarMisOrdenes(controlador.signal)
      .then(setOrdenes)
      .catch((fallo) => {
        if (!controlador.signal.aborted) setError(fallo.message);
      })
      .finally(() => {
        if (!controlador.signal.aborted) setCargando(false);
      });
    return () => controlador.abort();
  }, []);

  return (
    <section>
      <h1 className="mb-3">Mis compras</h1>
      {cargando && <p role="status">Cargando pedidos…</p>}
      {error && <p className="alert alert-danger" role="alert">{error}</p>}
      {!cargando && !error && ordenes.length === 0 && <p>Aún no tienes pedidos.</p>}
      {ordenes.map((orden) => (
        <article className="card mb-3" key={orden.id}>
          <div className="card-body">
            <h2 className="h5">Pedido #{orden.id}</h2>
            <p>{new Date(orden.fecha).toLocaleString('es-CL')} — <strong>{orden.estado}</strong></p>
            <p>{orden.formaEntrega}: {orden.direccion}</p>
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
