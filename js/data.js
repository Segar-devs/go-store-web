// =============================================================================
//  ESTADO + METADATOS DE PRESENTACIÓN
//  Los productos y categorías reales vienen de la API.
// =============================================================================

const state = {
  products: [],
  categories: [],
  orders: [],
  reviews: [],
  search: '',
  ready: false,
};

const CATALOG_META = {
  'Taza de barro negro': {
    number: '01', slug: 'ceramica', material: 'Barro negro oaxaqueño',
    dimensions: 'Ø 8 cm × 9 cm', origin: 'Oaxaca, México',
    image2: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=75',
  },
  'Lámpara de mesa Kyoto': {
    number: '02', slug: 'iluminacion', material: 'Bambú, papel washi, lino',
    dimensions: 'Ø 22 cm × 38 cm', origin: 'Kyoto, Japón',
    image2: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=800&q=75',
  },
  'Mantel de lino crudo': {
    number: '03', slug: 'textil', material: '100% lino belga',
    dimensions: '180 × 240 cm', origin: 'Galicia, España',
    image2: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=75',
  },
  'Cuaderno cosido a mano': {
    number: '04', slug: 'papeleria', material: 'Papel algodón, cartón forrado',
    dimensions: 'A5 (21 × 14,8 cm)', origin: 'Buenos Aires, Argentina',
    image2: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&q=75',
  },
  'Tetera de hierro fundido': {
    number: '05', slug: 'cocina', material: 'Hierro fundido, esmalte',
    dimensions: '1,2 L', origin: 'Iwate, Japón',
    image2: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=800&q=75',
  },
  'Cojín de lana merina': {
    number: '06', slug: 'textil', material: 'Lana merina, kapok',
    dimensions: '45 × 45 cm', origin: 'Patagonia, Argentina',
    image2: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800&q=75',
  },
  'Plato hondo esmaltado': {
    number: '07', slug: 'ceramica', material: 'Gres esmaltado',
    dimensions: 'Ø 22 cm × 5 cm', origin: 'Valencia, España',
    image2: 'https://images.unsplash.com/photo-1603199506016-b9a594b593c0?w=800&q=75',
  },
  'Vela de cera de soja': {
    number: '08', slug: 'iluminacion', material: 'Cera de soja, vidrio soplado',
    dimensions: '200 g', origin: 'Copenhague, Dinamarca',
    image2: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800&q=75',
  },
  'Cuchara de olivo': {
    number: '09', slug: 'cocina', material: 'Madera de olivo',
    dimensions: '30 cm', origin: 'Andalucía, España',
    image2: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=800&q=75',
  },
  'Set de plumas fuente': {
    number: '10', slug: 'papeleria', material: 'Resina, acero, tinta',
    dimensions: '14 cm (cerrada)', origin: 'Heidelberg, Alemania',
    image2: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&q=75',
  },
};

function slugify(text) {
  return String(text)
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function productById(id) {
  return state.products.find(p => p.id === id);
}

function enrichProduct(p, index, categories) {
  const meta = CATALOG_META[p.name] || {};
  const category = categories.find(c => c.id === p.category_id) || p.category || null;
  const slug = meta.slug || (category ? slugify(category.name) : 'otros');

  return {
    ...p,
    number: meta.number || String(index + 1).padStart(2, '0'),
    material: meta.material || '—',
    dimensions: meta.dimensions || '—',
    origin: meta.origin || '—',
    image: p.image_url || meta.image || '',
    image2: meta.image2 || p.image_url || '',
    category: slug,
    categoryName: category ? category.name : 'Otros',
  };
}

// ---- Carrito local (se sincroniza con el backend al pagar) ----
const cart = {
  items: [],

  add(productId, quantity = 1) {
    const product = productById(productId);
    if (!product) return;
    const existing = this.items.find(i => i.productId === productId);
    if (existing) existing.quantity += quantity;
    else this.items.push({ productId, quantity });
    this.save();
    this.notify({ type: 'add', productId });
  },

  remove(productId) {
    this.items = this.items.filter(i => i.productId !== productId);
    this.save();
    this.notify({ type: 'remove', productId });
  },

  update(productId, quantity) {
    const item = this.items.find(i => i.productId === productId);
    if (!item) return;
    if (quantity <= 0) { this.remove(productId); return; }
    item.quantity = quantity;
    this.save();
    this.notify({ type: 'update', productId });
  },

  clear() {
    this.items = [];
    this.save();
    this.notify({ type: 'clear' });
  },

  count() {
    return this.items.reduce((sum, i) => sum + i.quantity, 0);
  },

  subtotal() {
    return this.items.reduce((sum, i) => {
      const p = productById(i.productId);
      return sum + (p ? p.price * i.quantity : 0);
    }, 0);
  },

  save() { localStorage.setItem('go-store-cart', JSON.stringify(this.items)); },
  load() {
    try {
      const saved = localStorage.getItem('go-store-cart');
      if (saved) this.items = JSON.parse(saved);
    } catch (e) { this.items = []; }
  },
  listeners: [],
  subscribe(fn) { this.listeners.push(fn); },
  notify(meta) { this.listeners.forEach(fn => fn(meta || {})); },
};

cart.load();

// ---- Carga desde la API ----
async function loadProducts(search = '') {
  const query = search ? `?search=${encodeURIComponent(search)}&limit=100` : '?limit=100';
  const products = await api('/products' + query);
  state.products = (products || []).map((p, i) => enrichProduct(p, i, state.categories));
  state.search = search;
  return state.products;
}

async function loadCatalog() {
  const categories = await api('/categories');
  state.categories = (categories || []).map(c => ({ ...c, slug: slugify(c.name) }));
  await loadProducts('');
  state.ready = true;
  return state;
}

async function loadOrders() {
  state.orders = await api('/orders?limit=50');
  return state.orders;
}

async function loadReviews(productId) {
  state.reviews = await api(`/products/${productId}/reviews?limit=50`);
  return state.reviews;
}
