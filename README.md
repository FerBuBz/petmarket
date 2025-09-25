# PetMarket — Tienda para Mascotas

Sitio estático listo para vender productos para mascotas (perros, gatos, aves y accesorios). Incluye catálogo filtrable, carrito con persistencia en `localStorage` y un flujo simple de checkout.

## Uso

- Abre `index.html` en tu navegador.
- Filtra por categoría desde el encabezado.
- Agrega productos al carrito, ajusta cantidades y presiona “Finalizar compra”.

## Personalización rápida

- Moneda: en `app.js` cambia la línea del formateador:
  ```js
  const currency = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });
  ```
  Ajusta `es-MX` y `MXN` a tu país/moneda.

- Productos: edita el arreglo `PRODUCTS` en `app.js` para agregar, quitar o modificar productos. Campos:
  - `id`: identificador único
  - `nombre`: nombre visible
  - `categoria`: `perros | gatos | aves | accesorios`
  - `precio`: número (sin formato)
  - `emoji`: miniatura sencilla sin depender de imágenes

- Contacto/Horario: actualiza los datos en el `<footer>` dentro de `index.html`.

## Estructura

- `index.html`: estructura y contenido principal
- `styles.css`: estilos y diseño responsive
- `app.js`: catálogo, filtros y lógica del carrito

## Notas

- La tipografía usa Inter desde Google Fonts; si no hay conexión, caerá a fuentes del sistema.
- El carrito se guarda en `localStorage` bajo la llave `petmarket_cart`.

## Imágenes de productos

Puedes usar imágenes locales o URLs externas. Pasos recomendados:

1) Copia tus imágenes a una carpeta `images/` en este proyecto (por ejemplo: `images/croquetas-perro.jpg`).
2) En `app.js`, añade la propiedad `imagen` al producto correspondiente:

```js
{ id: 'd1', nombre: 'Croquetas Premium Perro 3kg', categoria: 'perros', precio: 389, imagen: 'images/croquetas-perro.jpg' }
```

- Si un producto tiene `imagen`, se mostrará la foto; si no, se verá el emoji por defecto.
- Las imágenes se cargan con `loading="lazy"` y se recortan con `object-fit: cover` para encajar.
