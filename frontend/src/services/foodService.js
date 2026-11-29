// src/services/foodService.js
// Talks to the backend /api/foods routes. api.js already adds the login token.
import api from './api';

export const foodService = {
  // Public: list of dishes (optionally one category)
  getAll: async (params = {}) => {
    const query = params.category ? { category: params.category } : {};
    const res = await api.get('/foods', { params: query });
    return res.data; // an array of dishes
  },

  // Admin only
  create: async (food) => (await api.post('/foods', food)).data,
  update: async (id, food) => (await api.put(`/foods/${id}`, food)).data,
  delete: async (id) => (await api.delete(`/foods/${id}`)).data,
};

export default foodService;