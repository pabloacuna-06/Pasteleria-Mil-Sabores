import { vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Productos from './Productos.jsx';
import { obtenerItemsCarrito } from '../services/carritoService.js';
import { productos } from '../data/productos.js';

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: async () => productos.map((producto) => ({
      ...producto,
      categoria: { nombre: producto.categoria },
    })),
  }));
});

afterEach(() => vi.unstubAllGlobals());

test('muestra los productos del catálogo', async () => {
  render(
    <MemoryRouter>
      <Productos />
    </MemoryRouter>
  );

  expect(await screen.findByText('Torta Cuadrada de Chocolate')).toBeInTheDocument();
});

test('filtra productos por búsqueda', async () => {
  render(
    <MemoryRouter>
      <Productos />
    </MemoryRouter>
  );

  fireEvent.change(screen.getByLabelText('Buscar producto'), { target: { value: 'Mousse' } });

  expect(await screen.findByText('Mousse de Chocolate')).toBeInTheDocument();
  expect(screen.queryByText('Torta Cuadrada de Chocolate')).not.toBeInTheDocument();
});

test('muestra la carga y el error si la API responde con un fallo', async () => {
  fetch.mockResolvedValue({ ok: false });

  render(
    <MemoryRouter>
      <Productos />
    </MemoryRouter>
  );

  expect(screen.getByRole('status')).toHaveTextContent('Cargando productos');
  expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo cargar el catálogo');
  expect(screen.queryByText('No se encontraron productos.')).not.toBeInTheDocument();
});

test('agrega al carrito un producto disponible solo en la API', async () => {
  const productoNuevo = { ...productos[0], codigo: 'NUEVO', categoria: { nombre: 'Tortas' } };
  fetch.mockResolvedValue({ ok: true, json: async () => [productoNuevo] });
  const alerta = vi.spyOn(window, 'alert').mockImplementation(() => {});

  try {
    render(
      <MemoryRouter>
        <Productos />
      </MemoryRouter>
    );

    fireEvent.click(await screen.findByRole('button', { name: 'Agregar al carrito' }));

    expect(obtenerItemsCarrito()).toEqual([
      { producto: { ...productoNuevo, categoria: 'Tortas' }, cantidad: 1 },
    ]);
  } finally {
    alerta.mockRestore();
    localStorage.removeItem('carritoMilSabores');
  }
});
