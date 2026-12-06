# Go Store — Web

**[English](README.md)** · [Español](README.es.md)

**Storefront that talks to the Go Store API.** Catalog, search, login, cart, checkout
and reviews, built with plain HTML, CSS and JavaScript — no framework, no build step.

![Storefront](docs/screenshots/02-catalogo.jpg)

---

## What it solves

| Business need | What the frontend provides |
|---|---|
| "I want a fast store without a heavy stack" | Vanilla SPA: no bundler, no dependencies, loads instantly |
| "Customers must find products quickly" | Live search, category filters and sorting |
| "The buying flow has to be obvious" | Catalog → product → cart → checkout → confirmation |
| "It must look professional on mobile and desktop" | Responsive layout with its own design system |

---

## Features

- **Catalog** with categories, search and pagination.
- **Product page** with images, price, stock and reviews.
- **Auth** against the API: register, login, refresh, session persistence.
- **Cart** with quantities and totals, synced with the API.
- **Checkout** with shipping data and order confirmation.
- **Orders** history for the logged-in user.
- **Reviews** with one review per product.
- **Admin** views for products and categories.
- **Design system**: tokens, reusable components and animations in pure CSS.

---

## Screenshots

18 screenshots in [`docs/screenshots/`](docs/screenshots) covering catalog, product,
cart, checkout, orders, reviews, admin and Swagger.

---

## Stack

| Part | Technology |
|---|---|
| Markup | HTML |
| Styles | CSS (own design system, no framework) |
| Logic | JavaScript (ES modules) |
| Data | Go Store API (REST + JWT) |

---

## Run it

```bash
# 1. Start the API (see go-store-api)
# 2. Serve the frontend
python -m http.server 8765
```

Open `http://localhost:8765`. The API URL is configured in `js`/`config`.

---

## Related repository

Backend: **[go-store-api](https://github.com/Segar-devs/go-store-api)**

---

## License

Proprietary. Copyright © 2026 Segar Devs. All rights reserved.
Reading and evaluation allowed; use, copying, modification or distribution without
written permission is not. See [LICENSE](LICENSE).
