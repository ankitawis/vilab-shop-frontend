const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1';
export const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://127.0.0.1:8001';
export const AUTH_BACKEND_URL = import.meta.env.VITE_AUTH_BACKEND_URL || 'http://127.0.0.1:8000';
const AUTH_API_BASE = import.meta.env.VITE_AUTH_API_BASE_URL || `${AUTH_BACKEND_URL}/api/v1/auth`;

export const TOKEN_STORAGE_KEY = 'vilab_shop_token';
export const AUTH_TOKEN_STORAGE_KEY = 'vilab_auth_token';
export const REFRESH_TOKEN_STORAGE_KEY = 'vilab_refresh_token';
export const COUPON_STORAGE_KEY = 'vilab_shop_coupon';

export function getAuthToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export function getViLabAuthToken() {
  return localStorage.getItem(AUTH_TOKEN_STORAGE_KEY) || '';
}

export function setViLabAuthTokens(accessToken, refreshToken) {
  if (accessToken) {
    localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, accessToken);
  } else {
    localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  }
  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, refreshToken);
  } else {
    localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
  }
}

export function getViLabRefreshToken() {
  return localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY) || '';
}

export function clearAllTokens() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
}

export function assetUrl(path) {
  if (!path) return `${import.meta.env.DEV ? '' : BACKEND_URL}/assets/images/carousel-image-1.jpg`;
  if (/^https?:\/\//i.test(path) || path.startsWith('data:')) {
    return path;
  }
  const clean = path.replace(/^\/+/, '');
  return import.meta.env.DEV ? `/${clean}` : `${BACKEND_URL}/${clean}`;
}

async function rawRequest(baseUrl, endpoint, options = {}, tokenOverride = null) {
  const token = tokenOverride ?? getAuthToken();
  const headers = {
    Accept: 'application/json',
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${baseUrl}${endpoint}`, {
    ...options,
    headers,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const firstValidationErr = payload?.errors
      ? Object.values(payload.errors).flat()[0]
      : null;
    const err = new Error(firstValidationErr || payload?.message || `Request failed (${response.status})`);
    err.status = response.status;
    err.payload = payload;
    throw err;
  }

  return payload;
}

const request = (endpoint, options = {}) => rawRequest(API_BASE, endpoint, options, getAuthToken());
const authRequest = (endpoint, options = {}) => rawRequest(AUTH_API_BASE, endpoint, options, getViLabAuthToken());

async function syncShopSession(vilabAccessToken, fallbackUser) {
  if (!vilabAccessToken) return { shopToken: '', shopUser: fallbackUser };

  try {
    const exchanged = await rawRequest(API_BASE, '/auth/exchange', { method: 'POST' }, vilabAccessToken);
    if (exchanged?.token) {
      setAuthToken(exchanged.token);
      return { shopToken: exchanged.token, shopUser: exchanged.user || fallbackUser };
    }
  } catch {
    // Allow auth login/register to succeed cleanly even if Shop backend is paused or restarted
  }

  return { shopToken: '', shopUser: fallbackUser };
}

export const shopApi = {
  // Catalog (Shop Backend)
  getHome: () => request('/shop/home'),
  getKits: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        qs.set(k, String(v));
      }
    });
    const str = qs.toString();
    return request(`/shop/kits${str ? `?${str}` : ''}`);
  },
  getKitBySku: (sku) => request(`/shop/kits/${encodeURIComponent(sku)}`),
  submitReview: (sku, data) =>
    request(`/shop/kits/${encodeURIComponent(sku)}/reviews`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  submitEnquiry: (sku, data) =>
    request(`/shop/kits/${encodeURIComponent(sku)}/enquiries`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  submitContact: (data) =>
    request('/shop/contact', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Auth (Vi Lab Auth API: /api/v1/auth/* + verified token exchange for Shop cart/orders)
  login: async (credentials) => {
    const res = await authRequest('/login', {
      method: 'POST',
      body: JSON.stringify({
        login: credentials.email,
        email: credentials.email,
        password: credentials.password,
        device_name: 'react-web',
      }),
    });

    const accessToken = res.access_token || res.token;
    setViLabAuthTokens(accessToken, res.refresh_token || '');
    const synced = await syncShopSession(accessToken, res.user);

    return {
      token: synced.shopToken || accessToken,
      authToken: accessToken,
      refreshToken: res.refresh_token || '',
      user: synced.shopUser || res.user,
    };
  },

  register: async (payload) => {
    const res = await authRequest('/register', {
      method: 'POST',
      body: JSON.stringify({
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        password: payload.password,
        address: payload.address,
        device_name: 'react-web',
      }),
    });

    const accessToken = res.access_token || res.token;
    setViLabAuthTokens(accessToken, res.refresh_token || '');
    const synced = await syncShopSession(accessToken, res.user);

    return {
      token: synced.shopToken || accessToken,
      authToken: accessToken,
      refreshToken: res.refresh_token || '',
      user: synced.shopUser || res.user,
    };
  },

  me: async () => {
    let authUser;
    try {
      const meRes = await authRequest('/me');
      authUser = meRes.user;
    } catch (err) {
      const refreshToken = getViLabRefreshToken();
      if (err.status === 401 && refreshToken) {
        const refreshed = await authRequest('/refresh', {
          method: 'POST',
          body: JSON.stringify({ refresh_token: refreshToken }),
        });
        const newAccess = refreshed.access_token || refreshed.token;
        setViLabAuthTokens(newAccess, refreshed.refresh_token || refreshToken);
        authUser = refreshed.user;
      } else {
        throw err;
      }
    }

    if (!getAuthToken() && getViLabAuthToken()) {
      await syncShopSession(getViLabAuthToken(), authUser);
    }

    return { user: authUser };
  },

  logout: async () => {
    const refreshToken = getViLabRefreshToken();
    try {
      await authRequest('/logout', {
        method: 'POST',
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
    } finally {
      clearAllTokens();
    }
  },

  // Cart (Shop Backend)
  getCart: (coupon) =>
    request(`/cart${coupon ? `?coupon=${encodeURIComponent(coupon)}` : ''}`),
  addToCart: (data) =>
    request('/cart/items', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateCartItem: (cartId, data) =>
    request(`/cart/items/${cartId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  removeCartItem: (cartId, coupon) =>
    request(`/cart/items/${cartId}${coupon ? `?coupon=${encodeURIComponent(coupon)}` : ''}`, {
      method: 'DELETE',
    }),
  clearCart: () => request('/cart', { method: 'DELETE' }),
  applyCoupon: (couponCode) =>
    request('/cart/apply-coupon', {
      method: 'POST',
      body: JSON.stringify({ couponCode }),
    }),

  // Checkout & Orders (Shop Backend)
  getCheckoutSummary: (coupon) =>
    request(`/checkout/summary${coupon ? `?coupon=${encodeURIComponent(coupon)}` : ''}`),
  createRazorpayOrder: (data) =>
    request('/checkout/razorpay-order', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  verifyPayment: (data) =>
    request('/checkout/verify-payment', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getOrders: () => request('/orders'),
  getOrderDetail: (checkoutId) => request(`/orders/${checkoutId}`),
};
