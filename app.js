// Utilidades de formato (COP + USD)
const COP_FORMAT = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0, maximumFractionDigits: 0 });
const USD_FORMAT = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const COP_TO_USD = 1 / 4000; // 1 USD ≈ 4000 COP (ajustable)
const fmtCOP = n => COP_FORMAT.format(n);
const fmtUSD = n => USD_FORMAT.format(n * COP_TO_USD);

// Catálogo de productos (emoji como miniatura para evitar dependencias de imágenes)
const PRODUCTS = [
  { id: 'd1', nombre: 'Croquetas Premium Perro 3kg', categoria: 'perros', precio: 389, emoji: '🐶' },
  { id: 'd2', nombre: 'Juguete Mordedera Resistente', categoria: 'perros', precio: 159, emoji: '🦴' },
  { id: 'd3', nombre: 'Cama Ortopédica M', categoria: 'perros', precio: 799, emoji: '🛏️' },
  // Ejemplo agregado: Pechera antitirones con amortiguación (dos imágenes)
  { id: 'd4', nombre: 'Pechera Chaleco Perros Antitirones y Amortiguación', categoria: 'perros', precio: 60000, imagenes: ['images/pecheraperro.jpg', 'images/tamañospecheraperro.jpg'] },
  { id: 'g1', nombre: 'Arena Aglomerante 10kg', categoria: 'gatos', precio: 279, emoji: '🐱' },
  { id: 'g2', nombre: 'Rascador con Poste', categoria: 'gatos', precio: 449, emoji: '🪵' },
  { id: 'g3', nombre: 'Pelotas con Cascabel (3p)', categoria: 'gatos', precio: 99, emoji: '🧶' },
  { id: 'a1', nombre: 'Alpiste 1kg', categoria: 'aves', precio: 85, emoji: '🐦' },
  { id: 'a2', nombre: 'Bebedero Para Jaula', categoria: 'aves', precio: 119, emoji: '🧴' },
  { id: 'a3', nombre: 'Jaula Compacta', categoria: 'aves', precio: 699, emoji: '🏠' },
  { id: 'x1', nombre: 'Correa Reflectante', categoria: 'accesorios', precio: 149, emoji: '🔗' },
  { id: 'x2', nombre: 'Plato Antideslizante', categoria: 'accesorios', precio: 129, emoji: '🥣' },
  { id: 'x3', nombre: 'Transportadora M', categoria: 'accesorios', precio: 549, emoji: '🧳' },
];

// Estado de la app
const state = {
  filtro: 'todos',
  carrito: loadCart(),
};

// Referencias del DOM
const grid = document.getElementById('productsGrid');
const cartDrawer = document.getElementById('cartDrawer');
const cartBackdrop = document.getElementById('cartBackdrop');
const cartItems = document.getElementById('cartItems');
const cartTotalCop = document.getElementById('cartTotalCop');
const cartTotalUsd = document.getElementById('cartTotalUsd');
const cartCount = document.getElementById('cartCount');

document.getElementById('openCartBtn').addEventListener('click', openCart);
document.getElementById('closeCartBtn').addEventListener('click', closeCart);
cartBackdrop.addEventListener('click', closeCart);
document.getElementById('checkoutBtn').addEventListener('click', checkout);

// Lightbox refs
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxPrev = document.getElementById('lightboxPrev');
const lightboxNext = document.getElementById('lightboxNext');
const lightboxClose = document.getElementById('lightboxClose');
let lightboxState = { images: [], index: 0 };

// Detecta número de WhatsApp desde el footer si existe
const WA_PHONE = (() => {
  const a = document.querySelector('a[href^="https://wa.me/"]');
  if (!a) return '';
  try { return new URL(a.href).pathname.replace('/', '').trim(); } catch { return ''; }
})();

// Filtros
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.filtro = btn.dataset.filter;
    renderProducts();
  });
});

// Render inicial
document.getElementById('year').textContent = new Date().getFullYear();
renderProducts();
renderCart();

// Funciones
function renderProducts() {
  const productos = PRODUCTS.filter(p => state.filtro === 'todos' || p.categoria === state.filtro);
  grid.innerHTML = productos.map(p => cardHTML(p)).join('');
  grid.querySelectorAll('.add-btn').forEach(btn => {
    btn.addEventListener('click', () => addToCart(btn.dataset.id));
  });
  setupCarousels(grid);
}

function cardHTML(p) {
  const imgs = Array.isArray(p.imagenes) ? p.imagenes : (p.imagen ? [p.imagen] : []);
  let thumb;
  if (imgs.length > 1) {
    thumb = `
      <div class="thumb has-img carousel">
        <div class="carousel-track">${imgs.map(src => `<img src="${src}" alt="${escapeText(p.nombre)}" loading="lazy">`).join('')}</div>
        <button class="carousel-btn prev" aria-label="Anterior">‹</button>
        <button class="carousel-btn next" aria-label="Siguiente">›</button>
      </div>
    `;
  } else if (imgs.length === 1) {
    thumb = `<div class="thumb has-img"><img src="${imgs[0]}" alt="${escapeText(p.nombre)}" loading="lazy"></div>`;
  } else {
    thumb = `<div class="thumb" aria-hidden="true">${p.emoji || '🐾'}</div>`;
  }
  return `
    <article class="card" data-id="${p.id}">
      ${thumb}
      <div class="title">${p.nombre}</div>
      <div class="meta"><span class="category">${prettyCategory(p.categoria)}</span><span class="price">${fmtCOP(p.precio)} <span class="price-usd">(${fmtUSD(p.precio)})</span></span></div>
      <button class="add-btn" data-id="${p.id}">Añadir al carrito</button>
    </article>
  `;
}

function prettyCategory(cat) {
  return ({ perros: 'Perros', gatos: 'Gatos', aves: 'Aves', accesorios: 'Accesorios' })[cat] || cat;
}

function addToCart(id) {
  const prod = PRODUCTS.find(p => p.id === id);
  if (!prod) return;
  const qty = state.carrito[id]?.qty || 0;
  state.carrito[id] = { prod, qty: qty + 1 };
  saveCart();
  renderCart();
  pulseCart();
}

function renderCart() {
  const entries = Object.values(state.carrito);
  if (entries.length === 0) {
    cartItems.innerHTML = `<p style="color: var(--muted);">Tu carrito está vacío. Agrega productos para continuar.</p>`;
  } else {
    cartItems.innerHTML = entries.map(({ prod, qty }) => cartItemHTML(prod, qty)).join('');
  }
  cartItems.querySelectorAll('[data-action]')?.forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.closest('.cart-item')?.dataset.id;
      if (!id) return;
      const action = btn.dataset.action;
      if (action === 'inc') changeQty(id, +1);
      if (action === 'dec') changeQty(id, -1);
      if (action === 'remove') removeItem(id);
    });
  });
  const total = entries.reduce((acc, { prod, qty }) => acc + prod.precio * qty, 0);
  cartTotalCop.textContent = fmtCOP(total);
  cartTotalUsd.textContent = `(${fmtUSD(total)})`;
  cartCount.textContent = entries.reduce((acc, e) => acc + e.qty, 0);
}

function cartItemHTML(prod, qty) {
  const imgs = Array.isArray(prod.imagenes) ? prod.imagenes : (prod.imagen ? [prod.imagen] : []);
  const first = imgs[0];
  const thumb = first ? `<img src="${first}" alt="" loading="lazy">` : (prod.emoji || '🐾');
  return `
    <div class="cart-item" data-id="${prod.id}">
      <div class="cart-emoji">${thumb}</div>
      <div>
        <div class="cart-title">${prod.nombre}</div>
        <div class="cart-sub">${fmtCOP(prod.precio)} c/u • ${fmtUSD(prod.precio)}</div>
        <div class="qty">
          <button data-action="dec" aria-label="Disminuir">−</button>
          <span>${qty}</span>
          <button data-action="inc" aria-label="Aumentar">+</button>
          <button class="remove" data-action="remove" aria-label="Eliminar">Quitar</button>
        </div>
      </div>
      <div class="price">${fmtCOP(prod.precio * qty)} <span class="cart-sub muted">(${fmtUSD(prod.precio * qty)})</span></div>
    </div>
  `;
}

function escapeText(s = '') {
  return String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c] || c);
}

function changeQty(id, delta) {
  if (!state.carrito[id]) return;
  state.carrito[id].qty += delta;
  if (state.carrito[id].qty <= 0) delete state.carrito[id];
  saveCart();
  renderCart();
}

function removeItem(id) {
  delete state.carrito[id];
  saveCart();
  renderCart();
}

function openCart() {
  cartDrawer.classList.add('open');
  cartDrawer.setAttribute('aria-hidden', 'false');
}
function closeCart() {
  cartDrawer.classList.remove('open');
  cartDrawer.setAttribute('aria-hidden', 'true');
}

function checkout() {
  if (Object.keys(state.carrito).length === 0) {
    alert('Tu carrito está vacío. Agrega productos para continuar.');
    return;
  }
  const msg = buildOrderMessageV2();
  const encoded = encodeURIComponent(msg);
  const phone = WA_PHONE || '573138627485';
  const url = `https://wa.me/${phone}?text=${encoded}`;
  window.open(url, '_blank');
}

function buildOrderMessage() {
  const brand = (document.querySelector('.logo')?.textContent || 'PetMarket').trim();
  const entries = Object.values(state.carrito);
  const lines = [];
  lines.push(`Hola ${brand}, me gustaría confirmar este pedido:`);
  lines.push('');
  entries.forEach(({ prod, qty }) => {
    lines.push(`• ${qty}× ${prod.nombre} — ${fmtCOP(prod.precio * qty)} (${fmtUSD(prod.precio * qty)})`);
  });
  const total = entries.reduce((acc, { prod, qty }) => acc + prod.precio * qty, 0);
  lines.push('');
  lines.push(`Total: ${fmtCOP(total)} (${fmtUSD(total)})`);
  lines.push('');
  lines.push('Datos de entrega: Nombre / Dirección / Ciudad / Método de pago');
  return lines.join('\n');
}

// Mensaje de pedido mejorado para WhatsApp
function buildOrderMessageV2() {
  const brand = (document.querySelector('.logo')?.textContent || 'PetMarket').trim();
  const entries = Object.values(state.carrito);
  const lines = [];
  lines.push(`Hola ${brand}, me gustaría confirmar este pedido:`);
  lines.push('');
  entries.forEach(({ prod, qty }) => {
    lines.push(`• ${qty}× ${prod.nombre}`);
    lines.push(`  Subtotal: ${fmtCOP(prod.precio * qty)} (${fmtUSD(prod.precio * qty)})`);
  });
  const total = entries.reduce((acc, { prod, qty }) => acc + prod.precio * qty, 0);
  lines.push('');
  lines.push(`Total: ${fmtCOP(total)} (${fmtUSD(total)})`);
  lines.push('');
  lines.push('Datos de entrega:');
  lines.push('- Nombre:');
  lines.push('- Dirección:');
  lines.push('- Ciudad:');
  lines.push('- Método de pago:');
  return lines.join('\n');
}

function pulseCart() {
  const btn = document.getElementById('openCartBtn');
  btn.animate([
    { transform: 'scale(1)' },
    { transform: 'scale(1.08)' },
    { transform: 'scale(1)' },
  ], { duration: 250 });
}

function loadCart() {
  try { return JSON.parse(localStorage.getItem('petmarket_cart') || '{}'); }
  catch { return {}; }
}
function saveCart() { localStorage.setItem('petmarket_cart', JSON.stringify(state.carrito)); }

// Inicializa carruseles con scroll por página
function setupCarousels(root = document) {
  root.querySelectorAll('.carousel').forEach(carousel => {
    const track = carousel.querySelector('.carousel-track');
    if (!track) return;
    const prev = carousel.querySelector('.carousel-btn.prev');
    const next = carousel.querySelector('.carousel-btn.next');
    const scrollByPage = dir => track.scrollBy({ left: dir * track.clientWidth, behavior: 'smooth' });
    prev?.addEventListener('click', () => scrollByPage(-1));
    next?.addEventListener('click', () => scrollByPage(1));
  });
}
