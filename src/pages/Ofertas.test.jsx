import { vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Ofertas from './Ofertas.jsx';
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

test('muestra cuatro productos en oferta', async () => {
  render(
    <MemoryRouter>
      <Ofertas />
    </MemoryRouter>
  );

  expect(await screen.findAllByText('Oferta')).toHaveLength(4);
});
