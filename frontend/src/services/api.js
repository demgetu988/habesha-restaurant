import axios from 'axios';

// Same URL logic as roomBookingService, so orders and bookings always talk to the same server.
// Local: http://localhost:5000/api   Deployed: set VITE_API_URL in your frontend host settings.
const rawBase = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');
const baseURL = rawBase.endsWith('/api') ? rawBase : `${rawBase}/api`;

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Finds the login token (same lookup as roomBookingService)
const getToken = () => {
  const direct =
    localStorage.getItem('token') ||
    localStorage.getItem('authToken') ||
    localStorage.getItem('accessToken');
  if (direct) return direct;

  for (const key of ['user', 'userInfo', 'auth', 'habesha_user']) {
    try {
      const obj = JSON.parse(localStorage.getItem(key));
      if (obj?.token) return obj.token;
    } catch {
      /* not JSON: skip */
    }
  }
  return null;
};

// Automatically attach JWT token to every outgoing request
api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
