# Pastelería Mil Sabores

## Integrantes

- Pablo Acuña
- Cristobal Cargnino

## Descripción

Tienda de pastelería en React conectada al backend Spring Boot. Permite explorar productos, iniciar sesion, comprar y revisar pedidos segun el rol.

## Tecnologías

- React
- Vite
- React Router
- Bootstrap
- JavaScript
- localStorage
- Vitest
- React Testing Library

## Funcionalidades

- Inicio.
- Catálogo cargado desde MySQL mediante la API.
- Búsqueda por nombre o código y filtro por categoría.
- Categorías con cantidades de productos actuales.
- Ofertas.
- Detalle de producto.
- Nosotros.
- Blogs y detalle de publicaciones.
- Contacto.
- Registro de clientes e inicio de sesión con JWT.
- Sesión persistente y cierre de sesión.
- Carrito persistente.
- Cambio de cantidades, eliminación de productos y vaciado del carrito.
- Checkout que crea una orden real en el backend.
- Retiro en tienda o despacho a domicilio.
- Total y subtotales calculados nuevamente por el servidor.
- Historial de compras del cliente.
- Revisión y cambio de estado de pedidos para vendedor y administrador.
- Administración CRUD de productos: crear, consultar, editar y eliminar.
- Compra exitosa y vista simulada de error. La vista de error está disponible en `/compra-error`, pero no está conectada al checkout.
- Quince pruebas automatizadas.

## Componentes propios

- **Navbar:** muestra los enlaces de navegación de la tienda y Administración.
- **Footer:** muestra el pie de página.
- **ProductoCard:** muestra los datos de un producto y permite ver su detalle o agregarlo al carrito.
- **FiltroProductos:** permite buscar productos y seleccionar una categoría.
- **CarritoItem:** muestra un producto del carrito, su cantidad y subtotal, con botones para cambiar la cantidad o eliminarlo.
- **ResumenCompra:** muestra las unidades y el total del carrito o checkout.
- **FormularioProducto:** permite ingresar o editar los datos de un producto.

## Ejecución

Desde la carpeta del proyecto:

```bash
npm install
npm run dev
```

Vite mostrará una dirección local, normalmente http://localhost:5173/.

## Pruebas

```bash
npm test
```

- 8 archivos de pruebas.
- 15 pruebas.
- Vitest y React Testing Library.
- Vitest fue utilizado siguiendo la recomendación del docente.

## Compilación

```bash
npm run build
```

La compilación se genera en la carpeta `dist`.

## Persistencia

La sesión JWT y el carrito se guardan en `localStorage`. Los usuarios, productos y ordenes se guardan en MySQL mediante el backend local en `http://localhost:8080`.

## Compra simulada

- No se solicitan tarjetas.
- No existe pasarela de pago.
- No se realiza ningún cobro real.

## Roles

- `CLIENTE`: carrito, checkout y sus propias compras.
- `VENDEDOR`: productos y revisión de pedidos.
- `ADMINISTRADOR`: las opciones del vendedor y eliminación de productos.

Las imágenes externas requieren conexión a internet.
