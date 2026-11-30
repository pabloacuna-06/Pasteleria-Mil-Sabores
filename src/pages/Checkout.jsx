import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ResumenCompra from '../components/ResumenCompra.jsx';
import {
  obtenerItemsCarrito,
  vaciarCarrito,
  calcularUnidades,
  calcularTotal,
} from '../services/carritoService.js';
import { obtenerSesion } from '../services/authService.js';
import { crearOrden } from '../services/ordenService.js';

export default function Checkout() {
  const navigate = useNavigate();
  const sesion = obtenerSesion();
  const items = obtenerItemsCarrito();
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  async function manejarCompra(evento) {
    evento.preventDefault();
    const datos = new FormData(evento.target);
    setGuardando(true);
    setError('');

    try {
      const orden = await crearOrden(items, datos.get('direccion'), datos.get('formaEntrega'));
      vaciarCarrito();
      navigate('/compra-exitosa', { state: { orden } });
    } catch (fallo) {
      setError(fallo instanceof TypeError ? 'No se pudo conectar con el servidor.' : fallo.message);
      setGuardando(false);
    }
  }

  if (items.length === 0) {
    return (
      <section>
        <h1 className="mb-3">Checkout</h1>
        <p>No puedes finalizar una compra porque tu carrito está vacío.</p>
        <Link className="btn btn-primary" to="/productos">Explorar productos</Link>
      </section>
    );
  }

  return (
    <section>
      <h1 className="mb-3">Confirmar pedido</h1>
      <div className="row g-4">
        <div className="col-12 col-lg-8">
          <form onSubmit={manejarCompra}>
            <div className="mb-3">
              <label className="form-label" htmlFor="nombre-checkout">Nombre completo</label>
              <input className="form-control" id="nombre-checkout" value={sesion.nombre} readOnly />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="correo-checkout">Correo</label>
              <input className="form-control" id="correo-checkout" value={sesion.email} readOnly />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="direccion-checkout">Dirección de entrega</label>
              <input className="form-control" id="direccion-checkout" name="direccion" type="text" maxLength={200} required />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="forma-entrega-checkout">Forma de entrega</label>
              <select className="form-select" id="forma-entrega-checkout" name="formaEntrega" defaultValue="" required>
                <option value="">Seleccione</option>
                <option value="Retiro en tienda">Retiro en tienda</option>
                <option value="Despacho a domicilio">Despacho a domicilio</option>
              </select>
            </div>
            <p className="text-muted">El servidor verificará nuevamente los precios antes de crear el pedido.</p>
            {error && <p className="alert alert-danger" role="alert">{error}</p>}
            <button className="btn btn-primary me-2" type="submit" disabled={guardando}>
              {guardando ? 'Creando pedido…' : 'Confirmar pedido'}
            </button>
            <Link className="btn btn-outline-secondary" to="/carrito">Volver al carrito</Link>
          </form>
        </div>
        <div className="col-12 col-lg-4">
          <ResumenCompra unidades={calcularUnidades(items)} total={calcularTotal(items)} />
        </div>
      </div>
    </section>
  );
}
