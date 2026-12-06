// =============================================================================
//  CAPA DE API · comunicación con el backend Go
// =============================================================================

// La URL del backend se puede sobreescribir con window.GO_STORE_API,
// con ?api=... en la URL, o con localStorage('go-store-api').
const API_CONFIG = {
  base: (window.GO_STORE_API
    || new URLSearchParams(location.search).get('api')
    || localStorage.getItem('go-store-api')
    || 'http://127.0.0.1:8080/api/v1').replace(/\/+$/, ''),
};

const auth = {
  get token() { return localStorage.getItem('go-store-token') || ''; },
  set token(v) { v ? localStorage.setItem('go-store-token', v) : localStorage.removeItem('go-store-token'); },
  get refresh() { return localStorage.getItem('go-store-refresh') || ''; },
  set refresh(v) { v ? localStorage.setItem('go-store-refresh', v) : localStorage.removeItem('go-store-refresh'); },
  get user() {
    try { return JSON.parse(localStorage.getItem('go-store-user') || 'null'); } catch { return null; }
  },
  set user(u) { u ? localStorage.setItem('go-store-user', JSON.stringify(u)) : localStorage.removeItem('go-store-user'); },
  get isLogged() { return !!this.token; },
  logout() { this.token = ''; this.refresh = ''; this.user = null; },
};

async function api(path, { method = 'GET', body, withAuth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (withAuth && auth.token) headers.Authorization = `Bearer ${auth.token}`;

  let res;
  try {
    res = await fetch(API_CONFIG.base + path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    throw new Error('No se pudo conectar con la API. Verifica que el backend esté corriendo.');
  }

  const text = await res.text();
  let data = null;
  if (text) {
    try { data = JSON.parse(text); } catch { data = text; }
  }

  if (!res.ok) {
    const msg = (data && data.error) ? data.error : `Error ${res.status}`;
    const error = new Error(msg);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}
