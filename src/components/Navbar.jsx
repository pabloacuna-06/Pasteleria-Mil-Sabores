import { Link, useNavigate } from 'react-router-dom';
import useSesion from '../hooks/useSesion.js';
import { cerrarSesion } from '../services/authService.js';

export default function Navbar() {
  const navigate = useNavigate();
  const sesion = useSesion();

  function salir() {
    cerrarSesion();
    navigate('/');
  }

  const esVendedor = sesion?.rol === 'VENDEDOR';
  const esAdministrador = sesion?.rol === 'ADMINISTRADOR';
  const puedeComprar = ['CLIENTE', 'ADMINISTRADOR'].includes(sesion?.rol);

  return (
    <nav className="navbar bg-white py-3" aria-label="Navegación principal">
      <div className="container d-flex flex-wrap gap-3 align-items-center">
        <Link className="navbar-brand" to={esVendedor ? '/gestion/ordenes' : '/'}>Pastelería Mil Sabores</Link>
        <ul className="nav flex-wrap flex-grow-1">
          {!esVendedor && <li className="nav-item"><Link className="nav-link" to="/">Inicio</Link></li>}
          <li className="nav-item"><Link className="nav-link" to="/productos">Productos</Link></li>
          {!esVendedor && (
            <>
              <li className="nav-item"><Link className="nav-link" to="/categorias">Categorías</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/ofertas">Ofertas</Link></li>
            </>
          )}
          {!sesion && <li className="nav-item"><Link className="nav-link" to="/registro">Registro</Link></li>}
          {!sesion && <li className="nav-item"><Link className="nav-link" to="/login">Iniciar sesión</Link></li>}
          {(!sesion || puedeComprar) && <li className="nav-item"><Link className="nav-link" to="/carrito">Carrito</Link></li>}
          {puedeComprar && <li className="nav-item"><Link className="nav-link" to="/mis-ordenes">Mis compras</Link></li>}
          {(esVendedor || esAdministrador) && <li className="nav-item"><Link className="nav-link" to="/gestion/ordenes">{esVendedor ? 'Pedidos' : 'Revisar pedidos'}</Link></li>}
          {esAdministrador && <li className="nav-item"><Link className="nav-link" to="/admin/productos">Administrar productos</Link></li>}
        </ul>
        {sesion && (
          <div className="d-flex align-items-center gap-2">
            <span className="small">{sesion.nombre} ({sesion.rol})</span>
            <button className="btn btn-outline-secondary btn-sm" type="button" onClick={salir}>Cerrar sesión</button>
          </div>
        )}
      </div>
    </nav>
  );
}
