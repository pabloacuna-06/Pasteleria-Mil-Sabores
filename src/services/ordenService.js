import { solicitarConSesion, URL_API } from './authService.js';

const URL_ORDENES = `${URL_API}/ordenes`;

async function procesarRespuesta(respuesta) {
  const cuerpo = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) {
    throw new Error(cuerpo.error ?? Object.values(cuerpo)[0] ?? 'No se pudo completar la solicitud.');
  }
  return cuerpo;
}

export async function crearOrden(items, direccion, formaEntrega) {
  const respuesta = await solicitarConSesion(URL_ORDENES, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      direccion,
      formaEntrega,
      items: items.map((item) => ({
        productoId: item.producto.id,
        cantidad: item.cantidad,
      })),
    }),
  });
  return procesarRespuesta(respuesta);
}

export async function listarMisOrdenes(signal) {
  const respuesta = await solicitarConSesion(`${URL_ORDENES}/mias`, {
    signal,
  });
  return procesarRespuesta(respuesta);
}

export async function listarOrdenes(signal) {
  const respuesta = await solicitarConSesion(URL_ORDENES, {
    signal,
  });
  return procesarRespuesta(respuesta);
}

export async function cambiarEstadoOrden(id, estado) {
  const respuesta = await solicitarConSesion(`${URL_ORDENES}/${id}/estado`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ estado }),
  });
  return procesarRespuesta(respuesta);
}
