const DEFAULT_PROD_API_BASE = 'https://thathapattikadaibillingsoftware.onrender.com/api';
const rawApiBase =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? '' : DEFAULT_PROD_API_BASE);

// Strip whitespace, trailing slashes, and a trailing '/api' so '/api/...' endpoints never produce '/api/api/...'
const API_BASE = rawApiBase.trim().replace(/\/+$/, '').replace(/\/api$/i, '');

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('tpk_token');
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    // If unauthorized and not already on login, redirect
    if (!window.location.pathname.includes('/login')) {
      localStorage.removeItem('tpk_token');
      localStorage.removeItem('tpk_admin');
      window.location.href = '/login';
    }
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const errorMsg = data.error || `Error ${response.status}: ${response.statusText}`;
    throw new Error(errorMsg);
  }
  return data;
}

export const api = {
  // Auth
  login: (username, password) => request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password })
  }),
  getMe: () => request('/api/auth/me'),
  changePassword: (current_password, new_password) => request('/api/auth/change-password', {
    method: 'POST',
    body: JSON.stringify({ current_password, new_password })
  }),

  // Categories & Products
  getCategories: () => request('/api/categories'),
  createCategory: (data) => request('/api/categories', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  getProducts: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/api/products${query ? `?${query}` : ''}`);
  },
  createProduct: (data) => request('/api/products', {
    method: 'POST',
    body: data instanceof FormData ? data : JSON.stringify(data)
  }),
  updateProduct: (id, data) => request(`/api/products/${id}`, {
    method: 'PUT',
    body: data instanceof FormData ? data : JSON.stringify(data)
  }),
  toggleProductStatus: (id, is_active) => request(`/api/products/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ is_active })
  }),

  // Billing
  createBill: (billData) => request('/api/bills', {
    method: 'POST',
    body: JSON.stringify(billData)
  }),
  getBills: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/api/bills${query ? `?${query}` : ''}`);
  },
  getBill: (id) => request(`/api/bills/${id}`),
  cancelBill: (id, reason) => request(`/api/bills/${id}/cancel`, {
    method: 'POST',
    body: JSON.stringify({ reason })
  }),

  // Dashboard
  getDashboard: (date) => request(`/api/dashboard${date ? `?date=${date}` : ''}`),

  // Reports
  getSalesReport: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/api/reports/sales${query ? `?${query}` : ''}`);
  },
  getTopProductsReport: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/api/reports/top-products${query ? `?${query}` : ''}`);
  },

  // Settings
  getSettings: () => request('/api/settings'),
  updateSettings: (data) => request('/api/settings', {
    method: 'PUT',
    body: JSON.stringify(data)
  }),

  // Health
  checkHealth: () => request('/api/health'),
};
