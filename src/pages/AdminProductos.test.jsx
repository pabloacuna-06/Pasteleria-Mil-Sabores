import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';
import AdminProductos from './AdminProductos.jsx';
import ProductoFormulario from './ProductoFormulario.jsx';

const rutaAdmin = '/admin/productos';
const urlProductos = 'http://localhost:8080/api/v1/productos';
const categoria = { id: 3, nombre: 'Postres Individuales' };
const producto = {
  id: 42,
  codigo: 'PI001',
  nombre: 'Mousse de Chocolate',
  precio: 5000,
  descripcion: 'Postre de chocolate',
  imagen: '',
  oferta: true,
  categoria,
};

function abrirPanel(ruta) {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path={rutaAdmin} element={<AdminProductos />} />
        <Route path={`${rutaAdmin}/nuevo`} element={<ProductoFormulario />} />
        <Route path={`${rutaAdmin}/editar/:codigo`} element={<ProductoFormulario />} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  localStorage.setItem('sesionMilSabores', JSON.stringify({
    token: 'token-de-prueba',
    rol: 'ADMINISTRADOR',
    nombre: 'Admin',
  }));
  vi.stubGlobal('fetch', vi.fn(async (url) => ({
    ok: true,
    json: async () => url.endsWith('/categorias') ? [categoria] : [producto],
  })));
});

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('crea un producto con el ID de la categoría en el cuerpo del POST', async () => {
  abrirPanel(`${rutaAdmin}/nuevo`);

  const guardar = await screen.findByRole('button', { name: 'Guardar producto' });
  fireEvent.change(screen.getByLabelText('Código'), { target: { value: 'PI002' } });
  fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Tiramisú' } });
  fireEvent.change(screen.getByLabelText('Categoría'), { target: { value: '3' } });
  fireEvent.change(screen.getByLabelText('Precio'), { target: { value: '5500' } });
  fireEvent.change(screen.getByLabelText('Descripción'), { target: { value: 'Postre italiano' } });
  fireEvent.click(guardar);

  expect(await screen.findByText('Producto creado correctamente.')).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledWith(urlProductos, expect.objectContaining({
    method: 'POST',
    body: JSON.stringify({
      codigo: 'PI002',
      nombre: 'Tiramisú',
      precio: 5500,
      descripcion: 'Postre italiano',
      imagen: '',
      oferta: false,
      categoria: { id: 3 },
    }),
  }));
});

test('edita por ID y conserva el código del producto', async () => {
  abrirPanel(`${rutaAdmin}/editar/PI001`);

  const guardar = await screen.findByRole('button', { name: 'Guardar producto' });
  expect(screen.getByLabelText('Código')).toBeDisabled();
  expect(screen.getByLabelText('Categoría')).toHaveValue('3');
  fireEvent.change(screen.getByLabelText('Precio'), { target: { value: '6000' } });
  fireEvent.click(guardar);

  expect(await screen.findByText('Producto actualizado correctamente.')).toBeInTheDocument();
  const [, solicitud] = fetch.mock.calls.find(([url]) => url === `${urlProductos}/42`);
  expect(solicitud.method).toBe('PUT');
  expect(JSON.parse(solicitud.body)).toMatchObject({ codigo: 'PI001', precio: 6000, categoria: { id: 3 } });
});

test('elimina por ID solo al confirmar y conserva la fila ante un error', async () => {
  const confirmar = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValue(true);
  abrirPanel(rutaAdmin);

  const eliminar = await screen.findByRole('button', { name: 'Eliminar' });
  fireEvent.click(eliminar);
  expect(confirmar).toHaveBeenCalled();
  expect(fetch).toHaveBeenCalledTimes(1);

  fetch.mockResolvedValueOnce({ ok: false });
  fireEvent.click(eliminar);
  expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo eliminar el producto.');
  expect(screen.getByText(producto.nombre)).toBeInTheDocument();

  fireEvent.click(eliminar);
  expect(await screen.findByText('Producto eliminado correctamente.')).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledWith(`${urlProductos}/42`, expect.objectContaining({
    method: 'DELETE',
    headers: { Authorization: 'Bearer token-de-prueba' },
  }));
  await waitFor(() => expect(screen.queryByText(producto.nombre)).not.toBeInTheDocument());
});
