import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registrarCliente } from '../services/authService.js';

export default function Registro() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function manejarRegistro(evento) {
    evento.preventDefault();
    const datos = new FormData(evento.target);
    const contrasena = datos.get('contrasena');

    if (contrasena !== datos.get('confirmacion')) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setError('');
    setCargando(true);
    try {
      await registrarCliente(datos.get('nombre'), datos.get('correo'), contrasena);
      navigate('/productos');
    } catch (fallo) {
      setError(fallo instanceof TypeError ? 'No se pudo conectar con el servidor.' : fallo.message);
      setCargando(false);
    }
  }

  return (
    <section className="mx-auto" style={{ maxWidth: 560 }}>
      <h1 className="mb-3">Registro de cliente</h1>
      <form onSubmit={manejarRegistro}>
        <div className="mb-3">
          <label className="form-label" htmlFor="nombre-registro">Nombre</label>
          <input className="form-control" id="nombre-registro" name="nombre" type="text" maxLength={100} required />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="correo-registro">Correo</label>
          <input className="form-control" id="correo-registro" name="correo" type="email" maxLength={150} required />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="contrasena-registro">Contraseña</label>
          <input className="form-control" id="contrasena-registro" name="contrasena" type="password" minLength={6} maxLength={100} required />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="confirmacion-registro">Confirmar contraseña</label>
          <input className="form-control" id="confirmacion-registro" name="confirmacion" type="password" minLength={6} maxLength={100} required />
        </div>
        <button className="btn btn-primary" type="submit" disabled={cargando}>
          {cargando ? 'Registrando…' : 'Registrarme'}
        </button>
      </form>
      {error && <p className="alert alert-danger mt-3" role="alert">{error}</p>}
      <p className="mt-3">¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>.</p>
    </section>
  );
}
