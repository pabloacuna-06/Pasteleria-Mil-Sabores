const host = window.location.hostname === '127.0.0.1' ? '127.0.0.1' : 'localhost';
export const URL_API = `http://${host}:8080/api/v1`;
const URL_AUTH = `${URL_API}/auth`;
const CLAVE_SESION = 'sesionMilSabores';
let ultimaOperacion = Promise.resolve();

// Login, renovación y logout comparten la cookie. Se procesan en orden, incluso entre pestañas.
function conTurnoDeSesion(accion) {
  if (navigator.locks?.request) {
    return navigator.locks.request(CLAVE_SESION, accion);
  }
  const operacion = ultimaOperacion.then(accion);
  ultimaOperacion = operacion.catch(() => {});
  return operacion;
}

export function obtenerSesion() {
  const datos = localStorage.getItem(CLAVE_SESION);
  if (!datos) {
    return null;
  }

  try {
    return JSON.parse(datos);
  } catch {
    localStorage.removeItem(CLAVE_SESION);
    return null;
  }
}

function guardarSesion(sesion) {
  localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
  window.dispatchEvent(new Event('sesion-cambiada'));
  return sesion;
}

function limpiarSesion() {
  localStorage.removeItem(CLAVE_SESION);
  window.dispatchEvent(new Event('sesion-cambiada'));
}

async function enviar(ruta, datos) {
  return conTurnoDeSesion(async () => {
    const respuesta = await fetch(`${URL_AUTH}/${ruta}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos),
    });

    const cuerpo = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok) {
      throw new Error(cuerpo.error ?? Object.values(cuerpo)[0] ?? 'No se pudo completar la solicitud.');
    }

    return guardarSesion(cuerpo);
  });
}

export function iniciarSesion(email, clave) {
  return enviar('login', { email, clave });
}

export function registrarCliente(nombre, email, clave) {
  return enviar('registro', { nombre, email, clave });
}

export function cerrarSesion() {
  limpiarSesion();
  return conTurnoDeSesion(() => fetch(`${URL_AUTH}/logout`, {
    method: 'POST',
    credentials: 'include',
  })).catch(() => {});
}

function mismoUsuario(anterior, actual) {
  return anterior && actual && anterior.id === actual.id && anterior.email === actual.email;
}

function renovarSesion(anterior) {
  return conTurnoDeSesion(async () => {
    const actual = obtenerSesion();
    if (!mismoUsuario(anterior, actual)) return null;
    if (actual.token !== anterior.token) return actual;

    const respuesta = await fetch(`${URL_AUTH}/renovar`, { method: 'POST', credentials: 'include' });
    if (obtenerSesion()?.token !== anterior.token) return null;

    if (respuesta.status === 401 || respuesta.status === 403) {
      limpiarSesion();
      return null;
    }
    if (!respuesta.ok) return null;

    const nueva = await respuesta.json();
    if (obtenerSesion()?.token !== anterior.token) return null;
    if (!nueva.token || !mismoUsuario(anterior, nueva)) {
      limpiarSesion();
      return null;
    }
    return guardarSesion(nueva);
  });
}

export async function solicitarConSesion(url, opciones = {}) {
  function enviarConToken(sesion) {
    const headers = { ...opciones.headers };
    if (sesion?.token) headers.Authorization = `Bearer ${sesion.token}`;
    return fetch(url, { ...opciones, headers });
  }

  const anterior = obtenerSesion();
  const respuesta = await enviarConToken(anterior);
  if (respuesta.status !== 401 || !anterior?.token || opciones.signal?.aborted) return respuesta;

  const nueva = await renovarSesion(anterior).catch(() => null);
  if (!nueva || opciones.signal?.aborted || obtenerSesion()?.token !== nueva.token) return respuesta;

  const reintento = await enviarConToken(nueva);
  if (reintento.status === 401 && obtenerSesion()?.token === nueva.token) limpiarSesion();
  return reintento;
}

export function tieneRol(...roles) {
  return roles.includes(obtenerSesion()?.rol);
}
