import { useParams, Link } from 'react-router-dom';
import useCatalogo from '../hooks/useCatalogo.js';
import EstadoCatalogo from '../components/EstadoCatalogo.jsx';
import { agregarAlCarrito } from '../services/carritoService.js';

export default function DetalleProducto({ soloLectura = false }) {
  const { productos, cargando, error } = useCatalogo();
  const { codigo } = useParams();
  const producto = productos.find((producto) => producto.codigo === codigo);

  if (cargando || error) {
    return (
      <section>
        <EstadoCatalogo cargando={cargando} error={error} />
        <Link className="btn btn-primary" to="/productos">Volver a productos</Link>
      </section>
    );
  }

  if (!producto) {
    return (
      <section>
        <h1 className="mb-3">Producto no encontrado</h1>
        <Link className="btn btn-primary" to="/productos">Volver a productos</Link>
      </section>
    );
  }

  return (
    <section>
      <article className="card mb-4">
        {producto.imagen && (
          <img className="card-img-top producto-imagen" src={producto.imagen} alt={producto.nombre} />
        )}
        <div className="card-body">
          <p className="text-muted mb-2">{producto.codigo}</p>
          <h1 className="card-title">{producto.nombre}</h1>
          <p className="card-text">{producto.categoria}</p>
          <p className="card-text">{producto.descripcion}</p>
          <p className="fw-bold">${producto.precio.toLocaleString('es-CL')}</p>
          {!soloLectura && (
            <button className="btn btn-primary" type="button" onClick={() => {
              agregarAlCarrito(producto.codigo, producto);
              window.alert('Producto agregado al carrito.');
            }}>
              Agregar al carrito
            </button>
          )}
        </div>
      </article>
      <Link className="btn btn-primary" to="/productos">Volver a productos</Link>
    </section>
  );
}
