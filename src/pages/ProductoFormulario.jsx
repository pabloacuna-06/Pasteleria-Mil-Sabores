import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import FormularioProducto from '../components/FormularioProducto.jsx';
import { consultarCategorias, consultarProductos, guardarProducto } from '../services/catalogoService.js';

export default function ProductoFormulario() {
  const { codigo } = useParams();
  return <EditorProducto key={codigo ?? ''} codigo={codigo} />;
}

function EditorProducto({ codigo }) {
  const navigate = useNavigate();
  const [producto, setProducto] = useState();
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [errorCarga, setErrorCarga] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const controlador = new AbortController();

    async function cargarFormulario() {
      try {
        const [listaCategorias, productos] = await Promise.all([
          consultarCategorias(controlador.signal),
          codigo ? consultarProductos(controlador.signal) : [],
        ]);

        if (!controlador.signal.aborted) {
          setCategorias(listaCategorias);
          setProducto(productos.find((item) => item.codigo === codigo));
        }
      } catch {
        if (!controlador.signal.aborted) {
          setErrorCarga('No se pudieron cargar los datos del formulario.');
        }
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false);
        }
      }
    }

    cargarFormulario();
    return () => controlador.abort();
  }, [codigo]);

  async function guardar(datos) {
    setGuardando(true);
    setError('');

    try {
      await guardarProducto(datos, producto?.id);
      navigate('/admin/productos', {
        state: { exito: codigo ? 'Producto actualizado correctamente.' : 'Producto creado correctamente.' },
      });
    } catch (fallo) {
      setError(fallo instanceof TypeError ? 'No se pudo conectar con el servidor.' : fallo.message);
      setGuardando(false);
    }
  }

  const noEncontrado = codigo && !producto && !cargando && !errorCarga;

  return (
    <section>
      <h1 className="mb-3">{codigo ? 'Editar producto' : 'Nuevo producto'}</h1>
      {cargando && <p role="status">Cargando formulario…</p>}
      {guardando && <p role="status">Guardando producto…</p>}
      {(errorCarga || error) && <p className="alert alert-danger" role="alert">{errorCarga || error}</p>}
      {noEncontrado && <p role="alert">Producto no encontrado.</p>}
      {!cargando && !errorCarga && !noEncontrado && (
        <FormularioProducto producto={producto} categorias={categorias} guardando={guardando} alGuardar={guardar} />
      )}
      <Link className="btn btn-outline-secondary mt-3" to="/admin/productos">Cancelar</Link>
    </section>
  );
}
