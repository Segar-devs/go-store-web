# Tienda — Frontend (HTML/CSS/JS + API Go)

[English](README.md) · **Español**

Frontend de una tienda de objetos hechos a mano, conectado a una **API REST en Go +
PostgreSQL**. Es la parte visual del sistema; el backend vive en
[go-store-api](https://github.com/Segar-devs/go-store-api).

Diseño editorial (papel, tinta y cuero), animaciones orquestadas y flujo de compra real.

---

## 🧭 Cómo funciona el sistema

```
┌─────────────────────┐        HTTP/JSON        ┌──────────────────────┐
│  go-store-web       │  ───────────────────►   │  go-store-api        │
│  HTML + CSS + JS    │  ◄───────────────────   │  Go + Gin + GORM     │
│  (SPA, :8765)       │        JSON             │  (:8080)             │
└─────────────────────┘                         └──────────┬───────────┘
                                                           │ SQL
                                                           ▼
                                                ┌──────────────────────┐
                                                │  PostgreSQL          │
                                                └──────────────────────┘
```

- **Este repo (frontend)**: SPA que consume la API, muestra el catálogo, gestiona
  el carrito y envía las acciones del usuario.
- **Backend**: reglas de negocio, autenticación, persistencia y seguridad.
- **PostgreSQL**: datos reales (productos, usuarios, pedidos, reseñas).

El frontend **no usa datos mock**: todo viene de la API.

---

## 🗺️ Mapa de rutas

La navegación es SPA (sin recargar), con `history.pushState`.

| Ruta | Vista | Datos que usa |
|---|---|---|
| `/` | Catálogo + portada | `GET /products`, `GET /categories` |
| `/?cat=ceramica` | Catálogo filtrado | filtro local por categoría |
| `/?q=lámpara` | Búsqueda | `GET /products?search=…` |
| `/product?id=1` | Detalle del producto | producto del catálogo + `GET /products/1/reviews` |
| `/cart` | Carrito | carrito local + catálogo |
| `/checkout` | Datos de envío | `POST /orders/checkout` |
| `/login` | Iniciar sesión | `POST /auth/login` |
| `/register` | Crear cuenta | `POST /auth/register` + login |
| `/orders` | Historial de pedidos | `GET /orders` |

`serve.py` sirve `index.html` para rutas sin extensión, de modo que `/cart`,
`/product` o `/orders` funcionan al recargar.

---

## 🧱 Arquitectura del frontend

```
index.html
├── css/styles.css     # tokens de diseño, componentes y animaciones
└── js/
    ├── api.js         # fetch + JWT (localStorage)
    ├── data.js        # estado global, metadatos, carrito y carga desde la API
    └── app.js         # router, vistas, eventos, auth, checkout y animaciones
```

| Archivo | Responsabilidad |
|---|---|
| **index.html** | Shell de la página y configuración de `window.GO_STORE_API` |
| **api.js** | `api(path, options)` centraliza `fetch`, cabeceras y errores; `auth` guarda token y usuario |
| **data.js** | `state` (productos, categorías, pedidos, reseñas), metadatos editoriales, carrito en `localStorage`, `loadCatalog/loadProducts/loadReviews/loadOrders` |
| **app.js** | Router SPA, vistas, render, eventos, login/registro, checkout y efectos visuales |
| **serve.py** | Servidor SPA local (Python) |

### Flujo de datos

1. `init()` ejecuta `loadCatalog()` → pide categorías y productos.
2. `router()` lee `window.location.pathname` y renderiza la vista.
3. `bindEvents()` conecta botones y formularios de esa vista.
4. El **carrito** vive en `localStorage` y notifica cambios a la UI.
5. La **sesión** guarda `access_token` y `user` en `localStorage`.
6. Al pagar, el carrito local se **sincroniza** con el backend y se crea el pedido.

---

## 🛒 Flujo de compra (end-to-end)

| Paso | En la interfaz | Llamada a la API |
|---|---|---|
| 1 | Ver catálogo / buscar | `GET /products` |
| 2 | Abrir producto y añadir | carrito local |
| 3 | Ir a pagar | si no hay sesión → `/login` |
| 4 | Registrarse o entrar | `POST /auth/register` / `POST /auth/login` |
| 5 | Completar datos de envío | `POST /orders/checkout` (con JWT) |
| 6 | Ver pedido | `GET /orders` |

Antes del checkout, el frontend vacía el carrito del backend y sube el carrito
local, para que el pedido refleje exactamente lo que el usuario eligió.

---

## 🔌 API que consume

| Método | Endpoint | Uso |
|---|---|---|
| GET | `/api/v1/categories` | Categorías del catálogo |
| GET | `/api/v1/products` | Catálogo y búsqueda |
| GET | `/api/v1/products/:id/reviews` | Reseñas del detalle |
| POST | `/api/v1/products/:id/reviews` | Publicar reseña (JWT) |
| POST | `/api/v1/auth/register` | Crear cuenta |
| POST | `/api/v1/auth/login` | Iniciar sesión |
| GET | `/api/v1/cart` | Sincronizar carrito antes de pagar |
| POST | `/api/v1/cart/items` | Subir item al backend |
| DELETE | `/api/v1/cart/items/:id` | Limpiar carrito del backend |
| POST | `/api/v1/orders/checkout` | Crear pedido (JWT) |
| GET | `/api/v1/orders` | Historial de pedidos |

El resto de endpoints (admin, refresh, logout de servidor, etc.) están disponibles
y documentados en **Swagger**.

---

## ✨ Funcionalidad

- Catálogo y detalle desde la API.
- Filtro por categoría y **buscador**.
- Registro e inicio de sesión con JWT.
- Carrito persistente que se sincroniza al pagar.
- **Checkout con datos de envío** (nombre, teléfono, dirección, ciudad).
- Historial de pedidos.
- Reseñas con promedio, estrellas y una por usuario.
- Estados de stock: agotado y cantidad insuficiente.
- Diseño responsive, animaciones y `prefers-reduced-motion`.

---

## 🚀 Cómo correrlo

### 1. Backend

```powershell
git clone https://github.com/Segar-devs/go-store-api
cd go-store-api
# Crea .env con DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, JWT_SECRET
go run ./cmd/api
```

API en `http://127.0.0.1:8080`.

### 2. Cargar el catálogo (una vez)

```powershell
psql -U postgres -d go_store -f seed.sql
```

Crea 5 categorías y 10 productos.

### 3. Frontend

```powershell
git clone https://github.com/Segar-devs/go-store-web
cd go-store-web
python serve.py
```

Abre `http://127.0.0.1:8765`.

---

## ⚙️ Configurar la URL de la API

En `index.html`:

```html
<script>
  window.GO_STORE_API = 'http://127.0.0.1:8080/api/v1';
</script>
```

También puedes sobreescribirla con `?api=https://mi-api.com/api/v1`.

---

## 🎨 Diseño y animaciones

- **Paleta**: papel, tinta, cuero, lino.
- **Tipografía**: Fraunces (display) + Inter (cuerpo).
- **Layout**: fichas numeradas, sin grid de tarjetas idénticas.
- **Animaciones**: banda en movimiento, revelados al scroll, parallax, tilt 3D,
  transiciones de ruta y microinteracciones.
- **Accesibilidad**: foco visible, `aria-label`, `prefers-reduced-motion`.

---

## 📁 Estructura

```
go-store-web/
├── index.html
├── serve.py                 # servidor SPA
├── css/styles.css
├── js/
│   ├── api.js               # fetch + JWT
│   ├── data.js              # estado, metadatos, carrito
│   └── app.js               # router, vistas, eventos, animaciones
├── docs/screenshots/        # capturas del flujo real
└── README.md
```

---

## 🖼️ Capturas

| Portada | Catálogo | Búsqueda |
|---|---|---|
| ![Portada](docs/screenshots/01-portada.jpg) | ![Catálogo](docs/screenshots/02-catalogo.jpg) | ![Búsqueda](docs/screenshots/03-busqueda.jpg) |

| Producto | Reseñas | Carrito |
|---|---|---|
| ![Producto](docs/screenshots/05-producto.jpg) | ![Reseñas](docs/screenshots/06-resenas.jpg) | ![Carrito](docs/screenshots/07-carrito.jpg) |

| Checkout | Pedido | Login |
|---|---|---|
| ![Checkout](docs/screenshots/08-checkout.jpg) | ![Pedido](docs/screenshots/09-pedido.jpg) | ![Login](docs/screenshots/10-login.jpg) |

| Registro |
|---|
| ![Registro](docs/screenshots/04-registro.jpg) |

### Swagger · todas las APIs

| Health | Auth | Categories |
|---|---|---|
| ![Health](docs/screenshots/12-swagger-health.jpg) | ![Auth](docs/screenshots/13-swagger-auth.jpg) | ![Categories](docs/screenshots/14-swagger-categories.jpg) |

| Products | Cart | Orders |
|---|---|---|
| ![Products](docs/screenshots/15-swagger-products.jpg) | ![Cart](docs/screenshots/16-swagger-cart.jpg) | ![Orders](docs/screenshots/17-swagger-orders.jpg) |

| Reviews | Vista general |
|---|---|
| ![Reviews](docs/screenshots/18-swagger-reviews.jpg) | ![Swagger](docs/screenshots/11-swagger.jpg) |

---

## 🧪 Verificado end-to-end

- 10 productos cargados desde la API.
- Búsqueda por nombre.
- Registro → login automático.
- Carrito → checkout → pedido creado y stock descontado.
- Reseña publicada con promedio.
- Totales del carrito y del pedido coinciden.
- Sin errores de consola.

---

## ⚠️ Limitaciones conocidas

- El **pago es simulado** (no integra pasarela).
- El token se guarda en `localStorage` (para producción, valorar cookies httpOnly).
- No hay **panel de administración** en la UI (la API admin existe y está en Swagger).
- Las imágenes son de Unsplash; conviene autoalojarlas antes de desplegar.

---

## 🔗 Repositorios relacionados

- **Backend:** <https://github.com/Segar-devs/go-store-api>
- **Swagger local:** <http://localhost:8080/swagger>

---


## Licencia

Propietaria. Copyright © 2026 Segar Devs. Todos los derechos reservados.
Se permite leer y evaluar el código; no se autoriza su uso, copia, modificación ni distribución sin permiso escrito.
Ver [LICENSE](LICENSE).
