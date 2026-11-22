import api from './api';

export const authService = {
  /**
   * Login user
   * Accepts either an object ({ email, password }) or positional arguments (email, password)
   */
  login: async (email, password) => {
    try {
      const payload = typeof email === 'object' ? email : { email, password };
      const response = await api.post('/auth/login', payload);
      
      const data = response.data;
      
      // Store user payload and token if returned
      if (data) {
        const token = data.token || data.accessToken;
        if (token) {
          localStorage.setItem('user', JSON.stringify(data));
          localStorage.setItem('token', token);
        }
      }
      return data;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'Login failed. Please check your credentials.';
      throw new Error(errorMessage);
    }
  },

  /**
   * Register user
   * Accepts either an object ({ name, email, password }) or positional arguments
   */
  register: async (name, email, password) => {
    try {
      const payload = typeof name === 'object' ? name : { name, email, password };
      const response = await api.post('/auth/register', payload);

      const data = response.data;

      // Store user payload and token if returned upon registration
      if (data) {
        const token = data.token || data.accessToken;
        if (token) {
          localStorage.setItem('user', JSON.stringify(data));
          localStorage.setItem('token', token);
        }
      }
      return data;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'Registration failed. Please try again.';
      throw new Error(errorMessage);
    }
  },

  /**
   * Logout user
   * Clears storage and optionally triggers server-side logout
   */
  logout: async () => {
    try {
      // Optional: Call server endpoint if your backend tracks token blacklisting
      await api.post('/auth/logout').catch(() => {});
    } finally {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    }
  },

  /**
   * Fetch updated user profile from backend
   */
  getProfile: async () => {
    try {
      const response = await api.get('/auth/profile');
      
      // Keep cached local user data up to date
      if (response.data) {
        const currentUser = authService.getCurrentUser() || {};
        const updatedUser = { ...currentUser, ...response.data };
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }
      
      return response.data;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'Failed to fetch user profile.';
      throw new Error(errorMessage);
    }
  },

  /**
   * Safely retrieve stored user object
   */
  getCurrentUser: () => {
    try {
      const user = localStorage.getItem('user');
      return user ? JSON.parse(user) : null;
    } catch (error) {
      console.error('Failed to parse cached user:', error);
      return null;
    }
  },

  /**
   * Helper: Retrieve raw JWT token directly
   */
  getToken: () => {
    return localStorage.getItem('token') || authService.getCurrentUser()?.token || null;
  },

  /**
   * Helper: Check if session token exists
   */
  isAuthenticated: () => {
    return !!authService.getToken();
  }
};

export default authService;