import { solicitarConSesion, URL_API } from './authService.js';

const URL_PRODUCTOS = `${URL_API}/productos`;

export async function consultarProductos(signal) {
  const respuesta = await fetch(URL_PRODUCTOS, { signal });

  if (!respuesta.ok) {
    throw new Error('No se pudo cargar el catálogo.');
  }

  return respuesta.json();
}

export async function consultarCatalogo(signal) {
  const productos = await consultarProductos(signal);
  return productos.map((producto) => ({
    ...producto,
    categoria: producto.categoria.nombre,
  }));
}

export async function consultarCategorias(signal) {
  const respuesta = await fetch(`${URL_API}/categorias`, { signal });

  if (!respuesta.ok) {
    throw new Error('No se pudieron cargar las categorías.');
  }

  return respuesta.json();
}

export async function guardarProducto(datos, id) {
  const editando = id !== undefined;
  const respuesta = await solicitarConSesion(editando ? `${URL_PRODUCTOS}/${id}` : URL_PRODUCTOS, {
    method: editando ? 'PUT' : 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(datos),
  });

  if (respuesta.status === 409) {
    throw new Error('Ya existe un producto con ese código.');
  }

  if (!respuesta.ok) {
    throw new Error('No se pudo guardar el producto.');
  }
}

export async function eliminarProducto(id) {
  const respuesta = await solicitarConSesion(`${URL_PRODUCTOS}/${id}`, {
    method: 'DELETE',
  });

  if (!respuesta.ok) {
    throw new Error('No se pudo eliminar el producto.');
  }
}
