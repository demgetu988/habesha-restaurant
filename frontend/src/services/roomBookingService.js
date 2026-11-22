import axios from 'axios';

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

export const roomBookingService = {
  availability: async (room, check_in, check_out) =>
    (await client.get('/room-bookings/availability', { params: { room, check_in, check_out } })).data,
  today: async (names) =>
    (await client.get('/room-bookings/today', { params: { rooms: names.join('|') } })).data,
  create: async (data) => (await client.post('/room-bookings', data)).data,
  getMine: async () => (await client.get('/room-bookings/mine')).data,
  cancel: async (id) => (await client.patch(`/room-bookings/${id}/cancel`)).data,
  getAll: async () => (await client.get('/room-bookings')).data,
  update: async (id, patch) => (await client.patch(`/room-bookings/${id}`, patch)).data
};