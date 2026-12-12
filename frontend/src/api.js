function resolveApiBase() {
  const explicit = import.meta.env.VITE_API_URL;
  if (explicit) return explicit.replace(/\/$/, '');

  const host = import.meta.env.VITE_API_HOST;
  if (host) {
    const fullHost =
      host.includes('.') || host.startsWith('http') || host.startsWith('localhost')
        ? host
        : `${host}.onrender.com`;
    const base = fullHost.startsWith('http') ? fullHost : `https://${fullHost}`;
    return `${base.replace(/\/$/, '')}/api`;
  }

  return '/api';
}

const API_BASE = resolveApiBase();

export function getToken() {
  return localStorage.getItem('meditrack_token');
}

export function setToken(token) {
  if (token) {
    localStorage.setItem('meditrack_token', token);
  } else {
    localStorage.removeItem('meditrack_token');
  }
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || 'Request failed');
  }
  return data;
}

export const api = {
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  getMe: () => request('/auth/me'),
  updateMe: (body) => request('/auth/me', { method: 'PUT', body: JSON.stringify(body) }),

  getDashboard: () => request('/dashboard'),
  seedSample: () => request('/dashboard/seed-sample', { method: 'POST' }),

  getMedicines: () => request('/medicines'),
  createMedicine: (body) => request('/medicines', { method: 'POST', body: JSON.stringify(body) }),
  updateMedicine: (id, body) =>
    request(`/medicines/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteMedicine: (id) => request(`/medicines/${id}`, { method: 'DELETE' }),
  refillMedicine: (id, amount) =>
    request(`/medicines/${id}/refill`, { method: 'POST', body: JSON.stringify({ amount }) }),
  getStockLogs: () => request('/medicines/stock-logs'),

  markDose: (body) => request('/doses/mark', { method: 'POST', body: JSON.stringify(body) }),
  getHistory: (params = {}) => {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) search.set(k, v);
    });
    const qs = search.toString();
    return request(`/doses/history${qs ? `?${qs}` : ''}`);
  },

  getPatients: () => request('/patients'),
  createPatient: (body) => request('/patients', { method: 'POST', body: JSON.stringify(body) }),
  updatePatient: (id, body) =>
    request(`/patients/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deletePatient: (id) => request(`/patients/${id}`, { method: 'DELETE' })
};
