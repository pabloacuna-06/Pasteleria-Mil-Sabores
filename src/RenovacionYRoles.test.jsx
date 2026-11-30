import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import App from './App.jsx';

const API = 'http://localhost:8080/api/v1';
const SESION = 'sesionMilSabores';
const pedido = {
  id: 23, usuario: { nombre: 'Cliente de prueba', email: 'cliente@pasteleria.test' },
  direccion: 'Dato ficticio', formaEntrega: 'Retiro en tienda', estado: 'PENDIENTE', total: 5000,
  detalles: [{ id: 42, nombreProducto: 'Torta de prueba', cantidad: 2, subtotal: 5000 }],
};
const producto = { id: 24, codigo: 'PR001', nombre: 'Torta de prueba', precio: 2500,
  descripcion: 'Detalle del producto de prueba',
  categoria: { id: 1, nombre: 'Pastelería' } };

function respuesta(datos, status = 200) {
  return { status, ok: status >= 200 && status < 300, json: async () => datos };
}

function abrir(ruta) {
  render(<MemoryRouter initialEntries={[ruta]}><App /></MemoryRouter>);
}

async function ingresar(rol) {
  const nombre = rol === 'VENDEDOR' ? 'Vendedor de prueba' : 'Admin de prueba';
  vi.stubGlobal('fetch', vi.fn(async (url, opciones) => {
    if (url === API + '/auth/login') return respuesta({ nombre, rol, token: 'test-browser-token' });
    if (url === API + '/ordenes') return respuesta([pedido]);
    if (url === API + '/ordenes/23/estado' && opciones?.method === 'PATCH') {
      return respuesta({ ...pedido, estado: JSON.parse(opciones.body).estado });
    }
    if (url === API + '/productos') return respuesta([producto]);
    if (url === API + '/productos/24' && opciones?.method === 'DELETE') return respuesta(null, 204);
    throw new Error('Llamada imprevista ' + url);
  }));
  abrir('/login');
  fireEvent.change(screen.getByLabelText('Correo'), { target: { value: 'interno@pasteleria.test' } });
  fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'ClaveFicticia12' } });
  fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
  expect(await screen.findByRole('heading', { name: 'Revisión de pedidos' })).toBeVisible();
  expect(await screen.findByText('Pedido #23 — Cliente de prueba')).toBeVisible();
  expect(screen.getByText('Torta de prueba x 2 — $5.000')).toBeVisible();
}

async function abrirCatalogoInterno() {
  fireEvent.click(screen.getByRole('link', { name: 'Administrar productos' }));
  expect(await screen.findByRole('heading', { name: 'Administración de productos' })).toBeVisible();
  expect(await screen.findByText('Torta de prueba')).toBeVisible();
}

beforeEach(() => localStorage.clear());
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test('el vendedor consulta productos y pedidos sin acciones de compra ni edición', async () => {
  await ingresar('VENDEDOR');
  expect(screen.getByText('Vendedor de prueba (VENDEDOR)')).toBeVisible();
  expect(screen.getByText('PENDIENTE')).toBeVisible();
  expect(screen.queryByRole('combobox', { name: 'Estado' })).not.toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Pedidos', exact: true })).toBeVisible();
  for (const nombre of ['Inicio', 'Categorías', 'Ofertas', 'Carrito', 'Mis compras', 'Administrar productos']) {
    expect(screen.queryByRole('link', { name: nombre, exact: true })).not.toBeInTheDocument();
  }
  fireEvent.click(screen.getByRole('link', { name: 'Productos', exact: true }));
  expect(await screen.findByRole('heading', { name: 'Torta de prueba' })).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Agregar al carrito' })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('link', { name: 'Ver detalle' }));
  expect(await screen.findByText('Detalle del producto de prueba')).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Agregar al carrito' })).not.toBeInTheDocument();
});

test('una URL directa de administración redirige al vendedor a pedidos', async () => {
  localStorage.setItem(SESION, JSON.stringify({ nombre: 'Vendedor de prueba', rol: 'VENDEDOR', token: 'prueba' }));
  vi.stubGlobal('fetch', vi.fn(async () => respuesta([pedido])));
  abrir('/admin/productos/nuevo');
  expect(await screen.findByRole('heading', { name: 'Revisión de pedidos' })).toBeVisible();
  expect(screen.queryByRole('heading', { name: 'Nuevo producto' })).not.toBeInTheDocument();
});

test('administrador entra al panel y elimina un producto ficticio', async () => {
  await ingresar('ADMINISTRADOR');
  expect(screen.getByText('Admin de prueba (ADMINISTRADOR)')).toBeVisible();
  expect(screen.getByRole('link', { name: 'Carrito' })).toBeVisible();
  fireEvent.change(screen.getByLabelText('Estado'), { target: { value: 'EN_PREPARACION' } });
  await waitFor(() => expect(screen.getByLabelText('Estado')).toHaveValue('EN_PREPARACION'));
  expect(fetch).toHaveBeenCalledWith(API + '/ordenes/23/estado', expect.objectContaining({
    method: 'PATCH', headers: expect.objectContaining({ Authorization: 'Bearer test-browser-token' }),
    body: '{"estado":"EN_PREPARACION"}',
  }));
  await abrirCatalogoInterno();
  vi.spyOn(window, 'confirm').mockReturnValue(true);
  fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }));
  expect(await screen.findByText('Producto eliminado correctamente.')).toBeVisible();
  expect(fetch).toHaveBeenCalledWith(API + '/productos/24', expect.objectContaining({
    method: 'DELETE', headers: { Authorization: 'Bearer test-browser-token' },
  }));
});

const cliente = { id: 18, email: 'prueba@pasteleria.test', nombre: 'Cliente de prueba', rol: 'CLIENTE' };

test('una renovación rechazada limpia la sesión y vuelve al login', async () => {
  localStorage.setItem(SESION, JSON.stringify({ ...cliente, token: 'vencido-controlado' }));
  vi.stubGlobal('fetch', vi.fn(async () => respuesta({}, 401)));
  abrir('/mis-ordenes');
  expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeVisible();
  expect(localStorage.getItem(SESION)).toBeNull();
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(fetch).toHaveBeenCalledWith(API + '/ordenes/mias', expect.objectContaining({
    headers: { Authorization: 'Bearer vencido-controlado' },
  }));
  expect(fetch).toHaveBeenCalledWith(API + '/auth/renovar', { method: 'POST', credentials: 'include' });
});

test('guarda el JWT renovado y vuelve a pedir las compras con ese token', async () => {
  localStorage.setItem(SESION, JSON.stringify({ ...cliente, token: 'antes' }));
  vi.stubGlobal('fetch', vi.fn(async (url, opciones) => {
    if (url === API + '/auth/renovar') return respuesta({ ...cliente, token: 'nuevo' });
    return opciones.headers.Authorization === 'Bearer nuevo' ? respuesta([]) : respuesta({}, 401);
  }));
  abrir('/mis-ordenes');
  expect(await screen.findByText('Aún no tienes pedidos.')).toBeVisible();
  expect(JSON.parse(localStorage.getItem(SESION)).token).toBe('nuevo');
  expect(fetch).toHaveBeenCalledTimes(3);
});

test('cerrar sesión borra el JWT y solicita revocar la renovación', async () => {
  localStorage.setItem(SESION, JSON.stringify({ ...cliente, token: 'activo' }));
  vi.stubGlobal('fetch', vi.fn(async () => respuesta({}, 204)));
  abrir('/');
  fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
  expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toBeVisible();
  expect(localStorage.getItem(SESION)).toBeNull();
  await waitFor(() => expect(fetch).toHaveBeenCalledWith(API + '/auth/logout', {
    method: 'POST', credentials: 'include',
  }));
});
