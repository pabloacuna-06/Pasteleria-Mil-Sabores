export default function EstadoCatalogo({ cargando, error }) {
  if (cargando) {
    return <p role="status">Cargando productos…</p>;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  return null;
}
