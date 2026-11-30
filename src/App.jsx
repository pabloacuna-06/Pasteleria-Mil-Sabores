import { Navigate, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import Inicio from './pages/Inicio.jsx';
import Productos from './pages/Productos.jsx';
import Categorias from './pages/Categorias.jsx';
import Ofertas from './pages/Ofertas.jsx';
import DetalleProducto from './pages/DetalleProducto.jsx';
import Nosotros from './pages/Nosotros.jsx';
import Blogs from './pages/Blogs.jsx';
import BlogDetalle from './pages/BlogDetalle.jsx';
import Contacto from './pages/Contacto.jsx';
import Registro from './pages/Registro.jsx';
import Login from './pages/Login.jsx';
import CompraExitosa from './pages/CompraExitosa.jsx';
import CompraError from './pages/CompraError.jsx';
import Carrito from './pages/Carrito.jsx';
import Checkout from './pages/Checkout.jsx';
import AdminProductos from './pages/AdminProductos.jsx';
import ProductoFormulario from './pages/ProductoFormulario.jsx';
import MisOrdenes from './pages/MisOrdenes.jsx';
import GestionOrdenes from './pages/GestionOrdenes.jsx';
import AccesoDenegado from './pages/AccesoDenegado.jsx';
import RutaProtegida from './components/RutaProtegida.jsx';
import useSesion from './hooks/useSesion.js';

const ROLES_COMPRA = ['CLIENTE', 'ADMINISTRADOR'];
const ROLES_PEDIDOS = ['VENDEDOR', 'ADMINISTRADOR'];

export default function App() {
  const sesion = useSesion();
  const esVendedor = sesion?.rol === 'VENDEDOR';

  return (
    <>
      <Navbar />
      <main className="container py-5">
        <Routes>
          <Route path="/productos" element={<Productos soloLectura={esVendedor} />} />
          <Route path="/productos/:codigo" element={<DetalleProducto soloLectura={esVendedor} />} />
          <Route path="/gestion/ordenes" element={
            <RutaProtegida roles={ROLES_PEDIDOS}><GestionOrdenes soloLectura={esVendedor} /></RutaProtegida>
          } />
          {esVendedor ? (
            <Route path="*" element={<Navigate to="/gestion/ordenes" replace />} />
          ) : (
            <>
              <Route path="/" element={<Inicio />} />
              <Route path="/categorias" element={<Categorias />} />
              <Route path="/ofertas" element={<Ofertas />} />
              <Route path="/nosotros" element={<Nosotros />} />
              <Route path="/blogs" element={<Blogs />} />
              <Route path="/blogs/:id" element={<BlogDetalle />} />
              <Route path="/contacto" element={<Contacto />} />
              <Route path="/registro" element={<Registro />} />
              <Route path="/login" element={<Login />} />
              <Route path="/carrito" element={<Carrito />} />
              <Route path="/checkout" element={<RutaProtegida roles={ROLES_COMPRA}><Checkout /></RutaProtegida>} />
              <Route path="/mis-ordenes" element={<RutaProtegida roles={ROLES_COMPRA}><MisOrdenes /></RutaProtegida>} />
              <Route path="/admin/productos" element={<RutaProtegida roles={['ADMINISTRADOR']}><AdminProductos /></RutaProtegida>} />
              <Route path="/admin/productos/nuevo" element={<RutaProtegida roles={['ADMINISTRADOR']}><ProductoFormulario /></RutaProtegida>} />
              <Route path="/admin/productos/editar/:codigo" element={<RutaProtegida roles={['ADMINISTRADOR']}><ProductoFormulario /></RutaProtegida>} />
              <Route path="/compra-exitosa" element={<RutaProtegida roles={ROLES_COMPRA}><CompraExitosa /></RutaProtegida>} />
              <Route path="/compra-error" element={<CompraError />} />
              <Route path="/acceso-denegado" element={<AccesoDenegado />} />
            </>
          )}
        </Routes>
      </main>
      <Footer />
    </>
  );
}
