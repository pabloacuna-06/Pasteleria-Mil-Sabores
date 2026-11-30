import { Link, useLocation } from 'react-router-dom';

export default function CompraExitosa() {
  const { state } = useLocation();
  const orden = state?.orden;

  return (
    <section>
      <div className="alert alert-success">
        <h1 className="mb-3">Pedido registrado</h1>
        <p className="mb-0">Tu pedido fue guardado y quedó pendiente de revisión.</p>
      </div>
      {orden && (
        <div className="card mb-3">
          <div className="card-body">
            <h2 className="h5">Pedido #{orden.id}</h2>
            <p>Estado: {orden.estado}</p>
            <p>Dirección: {orden.direccion}</p>
            <p>Forma de entrega: {orden.formaEntrega}</p>
            <ul className="list-group mb-3">
              {orden.detalles.map((detalle) => (
                <li className="list-group-item" key={detalle.id}>
                  {detalle.nombreProducto} — {detalle.cantidad} unidad(es) — ${detalle.subtotal.toLocaleString('es-CL')}
                </li>
              ))}
            </ul>
            <p className="fw-bold mb-0">Total confirmado por el servidor: ${orden.total.toLocaleString('es-CL')}</p>
          </div>
        </div>
      )}
      <Link className="btn btn-primary me-2" to="/mis-ordenes">Ver mis compras</Link>
      <Link className="btn btn-outline-secondary" to="/productos">Seguir comprando</Link>
    </section>
  );
}
