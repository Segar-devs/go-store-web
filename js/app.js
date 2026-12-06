// =============================================================================
//  APP · Router, render, animaciones y conexión con la API
// =============================================================================

const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));

const formatPrice = (n) => `$${Number(n || 0).toFixed(0)}`;
const getQueryParam = (key) => new URLSearchParams(window.location.search).get(key);
const getCategoryName = (slug) => state.categories.find(c => c.slug === slug)?.name || slug;

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- Header / footer compartidos ----
function renderHeader() {
  const ticker = ['Envío gratis en todos los pedidos', 'Hecho a mano · tiradas cortas', 'Origen documentado en cada pieza', 'Devoluciones sin preguntas', 'Nuevo catálogo de otoño', 'Piezas únicas, no reimpresiones'];
  return `
    <div class="site-header-wrap" id="site-header-wrap">
      <header class="site-header" id="site-header">
        <div class="container site-header__inner">
          <div class="brand">
            <a href="/" data-link>
              <span class="brand__mark">·</span>Tienda
            </a>
          </div>
          <nav class="nav" aria-label="Navegación principal">
            <a href="/" class="nav__link nav__link--hide-mobile" data-link>Catálogo</a>
            <form class="search" id="search-form" role="search" aria-label="Buscar productos">
              <input class="search__input" type="search" name="q" placeholder="Buscar…" value="${state.search}" />
              <button class="search__btn" type="submit" aria-label="Buscar">→</button>
            </form>
            <span class="nav__auth" id="auth-area">${renderAuthArea()}</span>
            <a href="/cart" class="nav__link nav__cart" data-link>
              Carrito
              <span class="nav__cart-count" data-cart-count>0</span>
            </a>
          </nav>
        </div>
      </header>
      <div class="ticker" aria-hidden="true">
        <div class="ticker__track">
          ${[0, 1].map(() => ticker.map(t => `<span class="ticker__item">${t}</span>`).join('')).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderAuthArea() {
  if (auth.isLogged) {
    const name = auth.user?.name?.split(' ')[0] || 'Cuenta';
    return `<span class="nav__hello">Hola, ${name}</span><a href="#" class="nav__link" data-logout>Salir</a>`;
  }
  return `<a href="/login" class="nav__link" data-link>Iniciar sesión</a>`;
}

function renderFooter() {
  return `
    <footer class="site-footer">
      <div class="container">
        <div class="site-footer__grid">
          <div>
            <div class="site-footer__title">sobre la tienda</div>
            <p class="site-footer__text">
              Una selección de objetos hechos a mano, en tiradas cortas, por personas
              que se toman en serio su oficio. Cada pieza se documenta con su origen.
            </p>
          </div>
          <div>
            <div class="site-footer__title">catálogo</div>
            <ul class="site-footer__list">
              ${state.categories.map(c => `<li><a href="/?cat=${c.slug}" data-link>${c.name}</a></li>`).join('')}
            </ul>
          </div>
          <div>
            <div class="site-footer__title">cuenta</div>
            <ul class="site-footer__list">
              <li><a href="/login" data-link>Iniciar sesión</a></li>
              <li><a href="/cart" data-link>Ver carrito</a></li>
            </ul>
          </div>
        </div>
        <div class="site-footer__bottom">
          <span>Tienda · catálogo de otoño 2026</span>
          <span>Edición N.º 01</span>
        </div>
      </div>
    </footer>
  `;
}

function renderToast() {
  return `<div class="toast" id="toast" role="status" aria-live="polite"><span data-toast-text></span><span class="toast__bar"></span></div>`;
}

let toastTimer = null;
function showToast(message, type = 'success') {
  const toast = $('#toast');
  if (!toast) return;
  const text = $('[data-toast-text]', toast);
  if (text) text.textContent = message;
  toast.className = `toast toast--visible toast--${type}`;
  const bar = $('.toast__bar', toast);
  if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; }
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.className = 'toast'; }, 2800);
}

// ---- Vistas ----
function viewHome() {
  const catFilter = getQueryParam('cat');
  const filtered = catFilter ? state.products.filter(p => p.category === catFilter) : state.products;
  const currentCat = state.categories.find(c => c.slug === catFilter);
  const featured = state.products.find(p => p.number === '02' && p.image) || state.products.find(p => p.image) || state.products[0];
  const edition = catFilter ? currentCat?.name.toLowerCase() : 'otoño 2026';

  if (state.products.length === 0) {
    return `<div class="container"><div class="cart-empty">
      <h1 class="cart-empty__title">El catálogo está vacío</h1>
      <p>Agrega productos desde el panel de administración o corre el seed.</p>
    </div></div>`;
  }

  return `
    <section class="hero">
      <div class="container">
        <div class="hero__grid">
          <div class="hero__col">
            <span class="hero__edition">catálogo · ${edition}</span>
            <h1 class="hero__title display" aria-label="${catFilter ? 'Selección de ' + currentCat.name : 'Objetos para una vida considerada.'}">
              ${(catFilter
                ? ['Selección de', currentCat.name.toLowerCase() + '.']
                : ['Objetos para', 'una vida', 'considerada.']
              ).map((line, i) => `<span class="line"><span style="--i:${i}">${line}</span></span>`).join('')}
            </h1>
            <p class="hero__sub lead">
              ${catFilter
                ? `${filtered.length} ${filtered.length === 1 ? 'pieza' : 'piezas'} de ${currentCat.name.toLowerCase()}, hechas a mano o en tiradas cortas.`
                : 'Una selección de objetos hechos a mano, en tiradas cortas, por personas que se toman en serio su oficio.'}
            </p>
            <div class="hero__meta">
              <span><b data-count="${state.products.length}">0</b> piezas</span>
              <span><b data-count="${state.categories.length}">0</b> categorías</span>
              <span>origen documentado</span>
            </div>
            <span class="hero__scroll">desliza para explorar <i aria-hidden="true"></i></span>
          </div>
          ${featured ? `
          <a class="hero__figure" href="/product?id=${featured.id}" data-link aria-label="Ver ${featured.name}">
            <span class="hero__figure-num">N.º ${featured.number}</span>
            <img src="${featured.image}" alt="${featured.name}" />
            <span class="hero__figure-cap">
              <span>${featured.name}</span>
              <span>${formatPrice(featured.price)}</span>
            </span>
          </a>` : ''}
        </div>
      </div>
    </section>

    <div class="container">
      <nav class="category-list" aria-label="Categorías">
        <button class="category-list__item ${!catFilter ? 'category-list__item--active' : ''}" data-cat="">
          Todo <span class="category-list__count">${state.products.length}</span>
        </button>
        ${state.categories.map(c => {
          const count = state.products.filter(p => p.category === c.slug).length;
          if (count === 0) return '';
          return `<button class="category-list__item ${catFilter === c.slug ? 'category-list__item--active' : ''}" data-cat="${c.slug}">
            ${c.name} <span class="category-list__count">${count}</span>
          </button>`;
        }).join('')}
      </nav>

      ${state.search ? `<div class="search-results">Resultados para «<b>${state.search}</b>» · ${filtered.length} ${filtered.length === 1 ? 'pieza' : 'piezas'} <a href="/" data-link>Limpiar</a></div>` : ''}

      <div class="catalog" id="catalog">
        ${filtered.map((p, i) => productCard(p, i)).join('')}
        ${filtered.length === 0 ? `<p class="cart-empty">${state.search ? 'No encontramos piezas para «' + state.search + '».' : 'No hay piezas en esta categoría todavía.'}</p>` : ''}
      </div>
    </div>
  `;
}

function productCard(p, index = 0) {
  const outOfStock = p.stock <= 0;
  const reverse = index % 2 === 1 ? ' product--reverse' : '';
  return `
    <article class="product reveal-up${reverse}">
      <a class="product__media reveal-media" href="/product?id=${p.id}" data-link aria-label="Ver ${p.name}">
        <span class="product__media-clip">
          <img class="img-a" src="${p.image}" alt="${p.name}" decoding="async" />
          <img class="img-b" src="${p.image2 || p.image}" alt="" aria-hidden="true" loading="lazy" decoding="async" />
        </span>
        <span class="product__hover-label">Ver pieza <span aria-hidden="true">→</span></span>
      </a>
      <div class="product__body">
        <div class="product__header">
          <span class="product__number">N.º ${p.number}</span>
          <span class="product__price">${formatPrice(p.price)}</span>
        </div>
        <h2 class="product__name">
          <a href="/product?id=${p.id}" data-link>${p.name}</a>
        </h2>
        <p class="product__description">${(p.description || '').split('. ').slice(0, 2).join('. ')}.</p>
        <dl class="product__meta">
          <dt>Material</dt><dd>${p.material}</dd>
          <dt>Origen</dt><dd>${p.origin}</dd>
        </dl>
        <button class="product__action" data-add-to-cart="${p.id}" ${outOfStock ? 'disabled' : ''}>
          ${outOfStock ? 'Agotado' : 'Añadir al carrito'} <span class="arrow" aria-hidden="true">→</span>
        </button>
      </div>
    </article>
  `;
}

function viewProduct() {
  const id = parseInt(getQueryParam('id'), 10);
  const product = productById(id);
  if (!product) {
    return `
      <div class="container">
        <div class="cart-empty">
          <h1 class="cart-empty__title">Producto no encontrado</h1>
          <p>La pieza que buscas ya no está en el catálogo.</p>
          <p style="margin-top: 1.5rem;"><a href="/" class="product__action" data-link>Volver al catálogo →</a></p>
        </div>
      </div>
    `;
  }

  const related = state.products.filter(p => p.id !== id && p.category === product.category).slice(0, 3);
  const outOfStock = product.stock <= 0;

  return `
    <div class="container product-detail">
      <a href="/" class="product-detail__back" data-link>← Volver al catálogo</a>
      <div class="product-detail__grid">
        <div class="product-detail__image">
          <img src="${product.image}" alt="${product.name}" />
        </div>
        <div class="product-detail__body">
          <div class="product-detail__number">N.º ${product.number} · ${getCategoryName(product.category)}</div>
          <h1 class="product-detail__name">${product.name}</h1>
          <div class="product-detail__price">${formatPrice(product.price)}</div>
          <p class="product-detail__description">${product.description}</p>
          <dl class="product-detail__specs">
            <dt>Material</dt><dd>${product.material}</dd>
            <dt>Dimensiones</dt><dd>${product.dimensions}</dd>
            <dt>Origen</dt><dd>${product.origin}</dd>
            <dt>Disponible</dt><dd>${product.stock} ${product.stock === 1 ? 'unidad' : 'unidades'}</dd>
          </dl>
          <div class="product-detail__quantity">
            <span class="product-detail__quantity-label">Cantidad</span>
            <div class="qty-control" role="group" aria-label="Cantidad">
              <button type="button" data-qty="-1" aria-label="Disminuir">−</button>
              <span class="qty-control__value" data-qty-value>1</span>
              <button type="button" data-qty="1" aria-label="Aumentar">+</button>
            </div>
          </div>
          <button class="btn-primary" data-add-to-cart="${product.id}" ${outOfStock ? 'disabled' : ''}>
            ${outOfStock ? 'Agotado' : 'Añadir al carrito'} <span class="arrow" aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </div>

    ${renderReviews(product)}

    ${related.length > 0 ? `
      <div class="container related">
        <h2 class="related__title reveal-up">También de ${getCategoryName(product.category).toLowerCase()}</h2>
        <div class="related__list">
          ${related.map(p => `
            <a href="/product?id=${p.id}" class="related__item reveal-up" data-link>
              <div class="related__image">
                <img src="${p.image}" alt="${p.name}" loading="lazy" />
              </div>
              <div class="related__name">${p.name}</div>
              <div class="related__price">${formatPrice(p.price)}</div>
            </a>
          `).join('')}
        </div>
      </div>
    ` : ''}
  `;
}

function renderReviews(product) {
  const reviews = state.reviews || [];
  const avg = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) : 0;
  const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);

  return `
    <div class="container reviews reveal-up">
      <div class="reviews__head">
        <h2 class="reviews__title">Reseñas</h2>
        <div class="reviews__avg">
          ${reviews.length
            ? `<span class="reviews__stars">${stars(Math.round(avg))}</span> ${avg.toFixed(1)} / 5 · ${reviews.length} ${reviews.length === 1 ? 'reseña' : 'reseñas'}`
            : 'Sin reseñas todavía'}
        </div>
      </div>

      ${auth.isLogged ? `
        <form class="review-form" id="review-form" data-product="${product.id}" novalidate>
          <div class="review-form__rating">
            <span class="field__label">Tu valoración</span>
            <div class="stars" role="radiogroup" aria-label="Valoración de 1 a 5">
              ${[1, 2, 3, 4, 5].map(n => `<button type="button" class="star star--on" data-star="${n}" aria-label="${n} estrellas">★</button>`).join('')}
            </div>
            <input type="hidden" name="rating" id="rating" value="5" />
          </div>
          <textarea class="review-form__comment" id="comment" name="comment" rows="3" maxlength="1000" placeholder="Cuenta tu experiencia con esta pieza…"></textarea>
          <button type="submit" class="btn-primary">Publicar reseña</button>
        </form>
      ` : `
        <p class="reviews__login">Para dejar una reseña, <a href="/login?next=/product?id=${product.id}" data-link>inicia sesión</a>.</p>
      `}

      <ul class="reviews__list">
        ${reviews.length
          ? reviews.map(r => `
            <li class="review">
              <div class="review__stars" aria-label="${r.rating} de 5">${stars(r.rating)}</div>
              <p class="review__comment">${escapeHtml(r.comment || 'Sin comentario.')}</p>
              <span class="review__date">${new Date(r.created_at).toLocaleDateString('es-VE', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
            </li>
          `).join('')
          : '<li class="review review--empty">Sé el primero en reseñar esta pieza.</li>'}
      </ul>
    </div>
  `;
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function viewCart() {
  const items = cart.items;
  if (items.length === 0) {
    return `
      <div class="container cart-page">
        <h1 class="cart-page__title">Tu carrito</h1>
        <p class="cart-page__subtitle">Vacío por ahora.</p>
        <div class="cart-empty">
          <h2 class="cart-empty__title">Aún no has elegido nada.</h2>
          <p>Cuando algo te llame la atención, aparecerá aquí.</p>
          <p style="margin-top: 1.5rem;"><a href="/" class="product__action" data-link>Ver catálogo →</a></p>
        </div>
      </div>
    `;
  }

  const subtotal = cart.subtotal();
  const shipping = 0; // el backend calcula el total solo con los productos
  const total = subtotal + shipping;
  const totalQty = items.reduce((s, i) => s + i.quantity, 0);
  const hasStockIssue = items.some(i => {
    const p = productById(i.productId);
    return p && i.quantity > p.stock;
  });

  return `
    <div class="container cart-page">
      <h1 class="cart-page__title">Tu carrito</h1>
      <p class="cart-page__subtitle">${totalQty} ${totalQty === 1 ? 'objeto' : 'objetos'}.</p>

      <div class="cart-page__layout">
      <div class="cart-page__main">
      <ul class="cart-items">
        ${items.map((item, idx) => {
          const p = productById(item.productId);
          if (!p) return '';
          const exceeds = item.quantity > p.stock;
          return `
            <li class="cart-item" style="--i:${idx}">
              <a href="/product?id=${p.id}" class="cart-item__image" data-link>
                <img src="${p.image}" alt="${p.name}" />
              </a>
              <div>
                <div class="cart-item__number">N.º ${p.number}</div>
                <div class="cart-item__name"><a href="/product?id=${p.id}" data-link>${p.name}</a></div>
                <div class="qty-control" role="group" aria-label="Cantidad de ${p.name}">
                  <button type="button" data-cart-qty="${p.id}" data-cart-delta="-1" aria-label="Disminuir">−</button>
                  <span class="qty-control__value">${item.quantity}</span>
                  <button type="button" data-cart-qty="${p.id}" data-cart-delta="1" aria-label="Aumentar">+</button>
                </div>
                <button class="cart-item__remove" data-cart-remove="${p.id}">Quitar del carrito</button>
                ${exceeds ? `<div class="cart-item__warn">Solo quedan ${p.stock} unidades.</div>` : ''}
              </div>
              <div class="cart-item__right">
                <div class="cart-item__price">${formatPrice(p.price * item.quantity)}</div>
              </div>
            </li>
          `;
        }).join('')}
      </ul>
      </div>

      <aside class="cart-page__aside">
      <div class="cart-totals">
        <div class="cart-totals__row"><span>Subtotal</span><span>${formatPrice(subtotal)}</span></div>
        <div class="cart-totals__row"><span>Envío</span><span>Gratis</span></div>
        <div class="cart-totals__row cart-totals__row--total"><span>Total</span><span>${formatPrice(total)}</span></div>
      </div>

      <div style="margin-top: 2rem;">
        <button class="btn-primary" data-checkout ${hasStockIssue ? 'disabled' : ''}>
          ${hasStockIssue ? 'Revisa el stock' : 'Finalizar compra'} <span class="arrow" aria-hidden="true">→</span>
        </button>
        ${auth.isLogged
          ? ''
          : `<p class="cart-login-hint">Para pagar necesitas <a href="/login?next=/checkout" data-link>iniciar sesión</a>.</p>`}
      </div>
      </aside>
      </div>
    </div>
  `;
}

function viewLogin() {
  return `
    <div class="container">
      <form class="auth-form" id="login-form" novalidate>
        <h1 class="auth-form__title">Iniciar sesión</h1>

        <div class="field" style="--i:0">
          <label class="field__label" for="email">Correo electrónico</label>
          <input class="field__input" type="email" id="email" name="email" required autocomplete="email" />
        </div>

        <div class="field" style="--i:1">
          <label class="field__label" for="password">Contraseña</label>
          <input class="field__input" type="password" id="password" name="password" required autocomplete="current-password" minlength="8" />
        </div>

        <button type="submit" class="btn-primary" style="animation-delay:0.3s;">Entrar <span class="arrow" aria-hidden="true">→</span></button>

        <div class="auth-form__footer">
          ¿No tienes cuenta? <a href="/register${getQueryParam('next') ? '?next=' + encodeURIComponent(getQueryParam('next')) : ''}" data-link>Regístrate</a>
        </div>
      </form>
    </div>
  `;
}

function viewRegister() {
  return `
    <div class="container">
      <form class="auth-form" id="register-form" novalidate>
        <h1 class="auth-form__title">Crear cuenta</h1>

        <div class="field" style="--i:0">
          <label class="field__label" for="name">Nombre</label>
          <input class="field__input" type="text" id="name" name="name" required minlength="2" autocomplete="name" />
        </div>

        <div class="field" style="--i:1">
          <label class="field__label" for="email">Correo electrónico</label>
          <input class="field__input" type="email" id="email" name="email" required autocomplete="email" />
        </div>

        <div class="field" style="--i:2">
          <label class="field__label" for="password">Contraseña (mín. 8)</label>
          <input class="field__input" type="password" id="password" name="password" required minlength="8" autocomplete="new-password" />
        </div>

        <button type="submit" class="btn-primary" style="animation-delay:0.35s;">Crear cuenta <span class="arrow" aria-hidden="true">→</span></button>

        <div class="auth-form__footer">
          ¿Ya tienes cuenta? <a href="/login${getQueryParam('next') ? '?next=' + encodeURIComponent(getQueryParam('next')) : ''}" data-link>Inicia sesión</a>
        </div>
      </form>
    </div>
  `;
}

function viewOrders() {
  if (!auth.isLogged) {
    return `
      <div class="container cart-empty">
        <h1 class="cart-empty__title">Inicia sesión</h1>
        <p>Necesitas una cuenta para ver tus pedidos.</p>
        <p style="margin-top:1.5rem;"><a href="/login?next=/orders" class="product__action" data-link>Iniciar sesión →</a></p>
      </div>
    `;
  }

  if (!state.orders || state.orders.length === 0) {
    return `
      <div class="container cart-page">
        <h1 class="cart-page__title">Tus pedidos</h1>
        <div class="cart-empty">
          <h2 class="cart-empty__title">Todavía no has comprado nada.</h2>
          <p>Cuando hagas tu primer pedido aparecerá aquí.</p>
          <p style="margin-top:1.5rem;"><a href="/" class="product__action" data-link>Ver catálogo →</a></p>
        </div>
      </div>
    `;
  }

  return `
    <div class="container cart-page">
      <h1 class="cart-page__title">Tus pedidos</h1>
      <p class="cart-page__subtitle">${state.orders.length} pedido${state.orders.length === 1 ? '' : 's'}.</p>
      <ul class="orders-list">
        ${state.orders.map(o => `
          <li class="order-card">
            <div class="order-card__head">
              <span class="order-card__id">Pedido #${o.id}</span>
              <span class="order-card__status order-card__status--${o.status}">${o.status}</span>
            </div>
            <div class="order-card__meta">
              <span>${new Date(o.created_at).toLocaleDateString('es-VE', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
              <span>${(o.items || []).reduce((s, i) => s + i.quantity, 0)} artículo(s)</span>
              <span class="order-card__total">${formatPrice(o.total)}</span>
            </div>
            <ul class="order-card__items">
              ${(o.items || []).map(i => `<li>${i.product?.name || 'Producto'} × ${i.quantity} — ${formatPrice(i.unit_price * i.quantity)}</li>`).join('')}
            </ul>
          </li>
        `).join('')}
      </ul>
    </div>
  `;
}

function viewCheckout() {
  if (cart.items.length === 0) {
    return `
      <div class="container cart-page">
        <h1 class="cart-page__title">Finalizar compra</h1>
        <div class="cart-empty">
          <h2 class="cart-empty__title">Tu carrito está vacío.</h2>
          <p>Agrega una pieza antes de continuar.</p>
          <p style="margin-top:1.5rem;"><a href="/" class="product__action" data-link>Ver catálogo →</a></p>
        </div>
      </div>`;
  }
  if (!auth.isLogged) {
    return `
      <div class="container cart-empty">
        <h1 class="cart-empty__title">Inicia sesión</h1>
        <p>Necesitas una cuenta para finalizar la compra.</p>
        <p style="margin-top:1.5rem;"><a href="/login?next=/checkout" class="product__action" data-link>Iniciar sesión →</a></p>
      </div>`;
  }

  const total = cart.subtotal();
  const user = auth.user || {};

  return `
    <div class="container checkout">
      <a href="/cart" class="product-detail__back" data-link>← Volver al carrito</a>
      <h1 class="cart-page__title">Finalizar compra</h1>
      <p class="cart-page__subtitle">Revisa tus datos y confirma el pedido.</p>

      <div class="checkout__grid">
        <form class="checkout__form" id="checkout-form" novalidate>
          <h2 class="checkout__subtitle">Datos de envío</h2>

          <div class="field">
            <label class="field__label" for="ship-name">Nombre completo</label>
            <input class="field__input" id="ship-name" required value="${escapeHtml(user.name || '')}" />
          </div>
          <div class="field">
            <label class="field__label" for="ship-phone">Teléfono</label>
            <input class="field__input" id="ship-phone" required inputmode="tel" placeholder="+58 412 000 0000" />
          </div>
          <div class="field">
            <label class="field__label" for="ship-address">Dirección</label>
            <input class="field__input" id="ship-address" required placeholder="Calle, número, referencia" />
          </div>
          <div class="field">
            <label class="field__label" for="ship-city">Ciudad</label>
            <input class="field__input" id="ship-city" required />
          </div>

          <button type="submit" class="btn-primary">Confirmar pedido <span class="arrow" aria-hidden="true">→</span></button>
        </form>

        <aside class="checkout__summary">
          <h2 class="checkout__subtitle">Tu pedido</h2>
          <ul class="checkout__items">
            ${cart.items.map(i => {
              const p = productById(i.productId);
              if (!p) return '';
              return `<li><span>${p.name} × ${i.quantity}</span><span>${formatPrice(p.price * i.quantity)}</span></li>`;
            }).join('')}
          </ul>
          <div class="cart-totals__row"><span>Envío</span><span>Gratis</span></div>
          <div class="cart-totals__row cart-totals__row--total"><span>Total</span><span>${formatPrice(total)}</span></div>
          <p class="checkout__note">Pago simulado para demostración. No se cobrará ningún monto.</p>
        </aside>
      </div>
    </div>
  `;
}

// ---- Animaciones ----
let observer = null;
function setupReveals() {
  if (observer) observer.disconnect();
  const targets = $$('.reveal-up, .reveal-media');
  if (reducedMotion) { targets.forEach(el => el.classList.add('is-in')); return; }
  observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  targets.forEach(el => observer.observe(el));
}

function setupScrollEffects() {
  const header = $('#site-header');
  const progress = $('#scroll-progress');
  const heroFig = $('.hero__figure');

  const onScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('site-header--scrolled', y > 40);
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(y / max, 1) : 0;
      progress.style.transform = `scaleX(${ratio})`;
    }
    if (heroFig && !reducedMotion) heroFig.style.transform = `translateY(${Math.min(y * 0.08, 60)}px)`;
  };

  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

function setupTilt() {
  if (reducedMotion) return;
  $$('.product__media').forEach(media => {
    media.addEventListener('pointermove', (e) => {
      const r = media.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      media.style.setProperty('--mx', (px * 100) + '%');
      media.style.setProperty('--my', (py * 100) + '%');
      media.style.transform = `rotateX(${(py - 0.5) * -7}deg) rotateY(${(px - 0.5) * 7}deg) scale(1.02)`;
    });
    media.addEventListener('pointerleave', () => { media.style.transform = ''; });
  });
}

function runCountUp() {
  if (reducedMotion) return;
  $$('[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count, 10) || 0;
    const dur = 1000;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

// ---- Router ----
let currentPath = null;
async function renderView() {
  const path = window.location.pathname;
  const main = $('#app');
  if (!main) return;

  let view;

  if (path === '/' || path === '/index.html') {
    const q = getQueryParam('q') || '';
    if (q !== state.search) {
      try { await loadProducts(q); } catch (e) { showToast(e.message, 'error'); }
    }
    view = viewHome();
  } else if (path === '/product') {
    const id = parseInt(getQueryParam('id'), 10);
    try { await loadReviews(id); } catch (e) { state.reviews = []; }
    view = viewProduct();
  } else if (path === '/cart') {
    view = viewCart();
  } else if (path === '/checkout') {
    view = viewCheckout();
  } else if (path === '/login') {
    view = viewLogin();
  } else if (path === '/register') {
    view = viewRegister();
  } else if (path === '/orders') {
    if (!auth.isLogged) {
      history.replaceState({}, '', '/login?next=/orders');
      view = viewLogin();
    } else {
      try { await loadOrders(); } catch (e) { state.orders = []; }
      view = viewOrders();
    }
  } else {
    view = `
      <div class="container cart-empty">
        <h1 class="cart-empty__title">Página no encontrada</h1>
        <p>Esta ruta no existe.</p>
        <p style="margin-top: 1.5rem;"><a href="/" class="product__action" data-link>Volver al inicio →</a></p>
      </div>
    `;
  }

  main.innerHTML = view;
  bindEvents();
  setupReveals();
  setupTilt();
  runCountUp();
  window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'instant' });
}

function router() {
  const path = window.location.pathname + window.location.search;
  if (path === currentPath) return;
  currentPath = path;

  const main = $('#app');
  if (!main || reducedMotion || !main.innerHTML.trim()) {
    renderView();
    return;
  }

  main.classList.add('is-leaving');
  setTimeout(() => {
    renderView().then(() => main.classList.remove('is-leaving'));
  }, 200);
}

window.addEventListener('popstate', router);

// ---- Autenticación ----
async function handleLogin(form) {
  const email = $('#email', form).value.trim();
  const password = $('#password', form).value;
  if (!email || !password) { showToast('Completa correo y contraseña.', 'error'); return; }

  const btn = $('button[type="submit"]', form);
  if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = 'Entrando…'; }

  try {
    const data = await api('/auth/login', { method: 'POST', withAuth: false, body: { email, password } });
    auth.token = data.access_token;
    auth.refresh = data.refresh_token;
    auth.user = data.user;
    updateAuthUI();
    showToast(`Bienvenido, ${data.user.name}`);
    const next = getQueryParam('next') || '/';
    history.pushState({}, '', next);
    router();
  } catch (e) {
    showToast(e.message, 'error');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label; }
  }
}

async function handleRegister(form) {
  const name = $('#name', form).value.trim();
  const email = $('#email', form).value.trim();
  const password = $('#password', form).value;
  if (!name || !email || !password) { showToast('Completa todos los campos.', 'error'); return; }
  if (password.length < 8) { showToast('La contraseña debe tener al menos 8 caracteres.', 'error'); return; }

  const btn = $('button[type="submit"]', form);
  if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = 'Creando…'; }

  try {
    await api('/auth/register', { method: 'POST', withAuth: false, body: { name, email, password } });
    showToast('Cuenta creada. Iniciando sesión…');
    const data = await api('/auth/login', { method: 'POST', withAuth: false, body: { email, password } });
    auth.token = data.access_token;
    auth.refresh = data.refresh_token;
    auth.user = data.user;
    updateAuthUI();
    const next = getQueryParam('next') || '/';
    history.pushState({}, '', next);
    router();
  } catch (e) {
    showToast(e.message, 'error');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label; }
  }
}

function handleLogout() {
  auth.logout();
  updateAuthUI();
  showToast('Sesión cerrada');
  history.pushState({}, '', '/');
  router();
}

async function syncCartToBackend() {
  // El carrito local manda: limpiamos el del backend y subimos el local.
  const backendCart = await api('/cart');
  if (backendCart && Array.isArray(backendCart.items)) {
    for (const item of backendCart.items) {
      await api(`/cart/items/${item.id}`, { method: 'DELETE' });
    }
  }
  for (const item of cart.items) {
    await api('/cart/items', { method: 'POST', body: { product_id: item.productId, quantity: item.quantity } });
  }
}

// ---- Eventos ----
function bindEvents() {
  $$('.category-list__item').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const cat = e.currentTarget.dataset.cat;
      history.pushState({}, '', cat ? `/?cat=${cat}` : '/');
      router();
    });
  });

  $$('[data-add-to-cart]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      if (e.currentTarget.disabled) return;
      const id = parseInt(e.currentTarget.dataset.addToCart, 10);
      const qtyInput = $('[data-qty-value]');
      const qty = qtyInput ? parseInt(qtyInput.textContent, 10) || 1 : 1;
      cart.add(id, qty);
      const product = productById(id);
      if (product) showToast(`${product.name} añadido al carrito`);
    });
  });

  $$('[data-qty]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const delta = parseInt(e.currentTarget.dataset.qty, 10);
      const valueEl = $('[data-qty-value]');
      const current = parseInt(valueEl.textContent, 10) || 1;
      valueEl.textContent = Math.max(1, current + delta);
    });
  });

  $$('[data-cart-qty]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt(e.currentTarget.dataset.cartQty, 10);
      const delta = parseInt(e.currentTarget.dataset.cartDelta, 10);
      const item = cart.items.find(i => i.productId === id);
      if (item) cart.update(id, item.quantity + delta);
    });
  });

  $$('[data-cart-remove]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt(e.currentTarget.dataset.cartRemove, 10);
      cart.remove(id);
      showToast('Eliminado del carrito');
    });
  });

  // Buscador
  const searchForm = $('#search-form');
  if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = $('input', searchForm).value.trim();
      history.pushState({}, '', q ? `/?q=${encodeURIComponent(q)}` : '/');
      router();
    });
  }

  // Estrellas de la reseña
  $$('[data-star]').forEach(btn => {
    btn.addEventListener('click', () => {
      const n = parseInt(btn.dataset.star, 10);
      const input = $('#rating');
      if (input) input.value = n;
      $$('[data-star]').forEach(b => b.classList.toggle('star--on', parseInt(b.dataset.star, 10) <= n));
    });
  });

  // Formulario de reseña
  const reviewForm = $('#review-form');
  if (reviewForm) {
    reviewForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const productId = parseInt(reviewForm.dataset.product, 10);
      const rating = parseInt($('#rating').value, 10) || 5;
      const comment = $('#comment').value.trim();
      const btn = $('button[type="submit"]', reviewForm);
      if (btn) { btn.disabled = true; btn.textContent = 'Publicando…'; }
      try {
        await api(`/products/${productId}/reviews`, { method: 'POST', body: { rating, comment } });
        showToast('Reseña publicada');
        await loadReviews(productId);
        await renderView();
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = 'Publicar reseña'; }
      }
    });
  }

  // Carrito → checkout
  const checkoutBtn = $('[data-checkout]');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (cart.items.length === 0) { showToast('Tu carrito está vacío.', 'error'); return; }
      if (!auth.isLogged) { history.pushState({}, '', '/login?next=/checkout'); router(); return; }
      history.pushState({}, '', '/checkout');
      router();
    });
  }

  // Confirmar pedido (datos de envío)
  const checkoutForm = $('#checkout-form');
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = $('#ship-name').value.trim();
      const phone = $('#ship-phone').value.trim();
      const address = $('#ship-address').value.trim();
      const city = $('#ship-city').value.trim();
      if (!name || !phone || !address || !city) {
        showToast('Completa los datos de envío.', 'error');
        return;
      }
      const btn = $('button[type="submit"]', checkoutForm);
      if (btn) { btn.disabled = true; btn.textContent = 'Confirmando…'; }
      try {
        await syncCartToBackend();
        const order = await api('/orders/checkout', { method: 'POST', body: { name, phone, address, city } });
        cart.clear();
        updateCartCount({});
        showToast(`Pedido #${order.id} confirmado — ${formatPrice(order.total)}`);
        history.pushState({}, '', '/orders');
        router();
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = 'Confirmar pedido'; }
      }
    });
  }

  const loginForm = $('#login-form');
  if (loginForm) loginForm.addEventListener('submit', (e) => { e.preventDefault(); handleLogin(loginForm); });

  const registerForm = $('#register-form');
  if (registerForm) registerForm.addEventListener('submit', (e) => { e.preventDefault(); handleRegister(registerForm); });
}

function bindDelegatedEvents() {
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-link]');
    if (link) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      const url = link.getAttribute('href');
      if (url === window.location.pathname + window.location.search) return;
      history.pushState({}, '', url);
      router();
      return;
    }
    const logout = e.target.closest('[data-logout]');
    if (logout) { e.preventDefault(); handleLogout(); }
  });
}

// ---- UI de autenticación ----
function updateAuthUI() {
  const area = $('#auth-area');
  if (area) area.innerHTML = renderAuthArea();
}

// ---- Contador del carrito ----
let lastCount = 0;
function updateCartCount(meta) {
  const count = cart.count();
  $$('[data-cart-count]').forEach(el => {
    el.textContent = count || '0';
    if (meta && meta.type === 'add' && count !== lastCount) {
      el.classList.remove('nav__cart-count--bump');
      void el.offsetWidth;
      el.classList.add('nav__cart-count--bump');
    }
  });
  lastCount = count;
}

cart.subscribe((meta) => {
  updateCartCount(meta);
  if (window.location.pathname === '/cart') router();
});

// ---- Bootstrap ----
function renderBoot() {
  return `<div class="boot"><div class="boot__inner"><span class="boot__mark">·</span><p class="boot__text">Cargando catálogo…</p></div></div>`;
}

function renderFatal(message) {
  return `<div class="boot"><div class="boot__inner">
    <h1 class="boot__title">No se pudo cargar la tienda</h1>
    <p class="boot__text">${message}</p>
    <button class="btn-primary boot__retry" onclick="location.reload()">Reintentar</button>
  </div></div>`;
}

async function init() {
  document.body.insertAdjacentHTML('beforeend', renderBoot());

  try {
    await loadCatalog();
  } catch (e) {
    const boot = $('.boot');
    if (boot) boot.outerHTML = renderFatal(e.message);
    return;
  }

  const boot = $('.boot');
  if (boot) boot.remove();

  document.body.insertAdjacentHTML('afterbegin', renderHeader());
  document.body.insertAdjacentHTML('afterbegin', `<div class="scroll-progress" id="scroll-progress"></div>`);
  document.body.insertAdjacentHTML('beforeend', `<main id="app"></main>`);
  document.body.insertAdjacentHTML('beforeend', renderFooter());
  document.body.insertAdjacentHTML('beforeend', renderToast());

  bindDelegatedEvents();
  currentPath = null;
  await renderView();
  setupScrollEffects();
  updateCartCount({});
  updateAuthUI();
}

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(init);
} else {
  document.addEventListener('DOMContentLoaded', init);
}
