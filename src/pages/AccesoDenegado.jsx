import { Link } from 'react-router-dom';

export default function AccesoDenegado() {
  return (
    <section>
      <h1>Acceso denegado</h1>
      <p>Tu rol no tiene permiso para ver esta sección.</p>
      <Link className="btn btn-primary" to="/">Volver al inicio</Link>
    </section>
  );
}
