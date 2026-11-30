import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { iniciarSesion } from '../services/authService.js';

export default function Login() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function manejarLogin(evento) {
    evento.preventDefault();
    const datos = new FormData(evento.target);
    setError('');
    setCargando(true);

    try {
      const sesion = await iniciarSesion(datos.get('correo'), datos.get('contrasena'));
      navigate(sesion.rol === 'CLIENTE' ? '/productos' : '/gestion/ordenes');
    } catch (fallo) {
      setError(fallo instanceof TypeError ? 'No se pudo conectar con el servidor.' : fallo.message);
      setCargando(false);
    }
  }

  return (
    <section className="mx-auto" style={{ maxWidth: 560 }}>
      <h1 className="mb-3">Iniciar sesión</h1>
      <form onSubmit={manejarLogin}>
        <div className="mb-3">
          <label className="form-label" htmlFor="correo-login">Correo</label>
          <input className="form-control" id="correo-login" name="correo" type="email" maxLength={150} autoComplete="email" required />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="contrasena-login">Contraseña</label>
          <input className="form-control" id="contrasena-login" name="contrasena" type="password" minLength={6} maxLength={100} autoComplete="current-password" required />
        </div>
        <button className="btn btn-primary" type="submit" disabled={cargando}>
          {cargando ? 'Ingresando…' : 'Iniciar sesión'}
        </button>
      </form>
      {error && <p className="alert alert-danger mt-3" role="alert">{error}</p>}
      <p className="mt-3">¿No tienes cuenta? <Link to="/registro">Regístrate como cliente</Link>.</p>
    </section>
  );
}
