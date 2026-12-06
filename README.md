# Tienda · Frontend (conectado al backend Go)

Frontend de e-commerce conectado a una **API REST en Go + PostgreSQL**. Diseño editorial
(papel, tinta y cuero), con animaciones orquestadas y flujo de compra real.

## 🧱 Arquitectura

```
Frontend (HTML/CSS/JS)  →  API Go (Gin + GORM)  →  PostgreSQL
        :8765                     :8080
```

El frontend **no usa datos mock**: consume `/api/v1/products`, `/api/v1/categories`,
`/api/v1/auth/*`, `/api/v1/cart/*` y `/api/v1/orders/*`.

## ✨ Funcionalidad

- Catálogo y detalle de producto desde la API.
- Filtro por categoría.
- Registro e inicio de sesión con JWT.
- Carrito persistente (localStorage) que se sincroniza con el backend al pagar.
- Checkout transaccional: crea el pedido y descuenta stock.
- Historial de pedidos del usuario.
- Estados de stock (agotado / stock insuficiente).
- Diseño responsive, animaciones y `prefers-reduced-motion`.

## 🚀 Cómo correrlo

### 1. Backend

```powershell
cd ..\go-store
# .env con DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, JWT_SECRET
go run ./cmd/api
```

API en `http://127.0.0.1:8080`.

### 2. Cargar el catálogo (una vez)

```powershell
# Con psql (ajusta usuario/host)
psql -U postgres -d go_store -f seed.sql
```

Crea 5 categorías y 10 productos.

### 3. Frontend

```powershell
python serve.py
# o: PORT=8765 python serve.py
```

Abre `http://127.0.0.1:8765`.

> `serve.py` es un servidor SPA: sirve `index.html` en rutas como `/cart`, `/product` o `/orders`.

## ⚙️ Configurar la URL de la API

En `index.html`:

```html
<script>
  window.GO_STORE_API = 'http://127.0.0.1:8080/api/v1';
</script>
```

También puedes sobreescribirla con `?api=https://mi-api.com/api/v1`.

## 🔐 Flujo de compra

1. Añadir productos al carrito (sin cuenta).
2. Ir a pagar → pide iniciar sesión o registrarse.
3. El carrito local se sincroniza con el backend.
4. `POST /orders/checkout` crea el pedido y descuenta stock.
5. Se muestra el historial en `/orders`.

## 📁 Estructura

```
go-store-frontend/
├── index.html
├── serve.py              # servidor SPA
├── css/styles.css
├── js/
│   ├── api.js            # fetch + JWT (localStorage)
│   ├── data.js           # estado, metadatos editoriales, carrito
│   └── app.js            # router, vistas, animaciones, auth, checkout
├── docs/screenshots/     # capturas del flujo real
└── README.md
```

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

## 🧪 Verificado end-to-end

- 10 productos cargados desde la API.
- Registro → login automático.
- Carrito → checkout → pedido creado y stock descontado.
- Totales del carrito y del pedido coinciden.
- Sin errores de consola.

## 🔗 Backend

API en Go: **https://github.com/Sebas580/go-store-api** (Gin + GORM + PostgreSQL, JWT, tests).
