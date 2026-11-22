import axios from 'axios';

// Works whether VITE_API_URL ends with /api or not
const rawBase = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');
const API = rawBase.endsWith('/api') ? rawBase : `${rawBase}/api`;

const client = axios.create({ baseURL: API });

// Finds the login token. Adjust here if your AuthContext stores it differently.
const getToken = () => {
  const direct =
    localStorage.getItem('token') ||
    localStorage.getItem('authToken') ||
    localStorage.getItem('accessToken');
  if (direct) return direct;

  for (const key of ['user', 'userInfo', 'auth']) {
    try {
      const obj = JSON.parse(localStorage.getItem(key));
      if (obj?.token) return obj.token;
    } catch {
      /* not JSON: skip */
    }
  }
  return null;
};

client.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const contactService = {
  // Home contact form + Footer newsletter (public)
  send: async (message) => (await client.post('/contact', message)).data,

  // Admin > Messages (verify these paths in backend/routes/contactRoutes.js)
  getAll: async () => (await client.get('/contact')).data,
  markAsRead: async (id) => (await client.put(`/contact/${id}`, { read: true })).data,
  remove: async (id) => (await client.delete(`/contact/${id}`)).data
};