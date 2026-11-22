import { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext();

// Backends answer either { token, user: {...} } or a flat { _id, name, email, role, token }.
// The rest of the app expects ONE flat object with name, email, role and token.
const normalizeUser = (data) => {
  if (!data) return null;
  const token = data.token || data.accessToken;
  const base = data.user && typeof data.user === 'object' ? { ...data.user } : { ...data };
  return token ? { ...base, token } : base;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user from localStorage on initialization
  useEffect(() => {
    const userInfo = localStorage.getItem('user');
    if (userInfo) {
      try {
        setUser(normalizeUser(JSON.parse(userInfo)));
      } catch (error) {
        console.error('Failed to parse user data', error);
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  const saveSession = (data) => {
    const normalized = normalizeUser(data);
    setUser(normalized);
    localStorage.setItem('user', JSON.stringify(normalized));
    return normalized;
  };

  const login = async (email, password) => {
    const payload = typeof email === 'object' ? email : { email, password };
    const data = await authService.login(payload);
    return saveSession(data);
  };

  const register = async (...args) => {
    // Accept { name, email, password } or (name, email, password)
    let payload;
    if (typeof args[0] === 'object' && args[0] !== null) {
      payload = args[0];
    } else {
      const [name, email, password] = args;
      payload = { name, email, password };
    }

    let data = await authService.register(payload);

    // Registration worked but the server did not return a login token: sign in automatically
    if (!(data?.token || data?.accessToken)) {
      try {
        data = await authService.login({ email: payload.email, password: payload.password });
      } catch (error) {
        throw new Error('Your account was created, but automatic sign-in failed. Please sign in.');
      }
    }

    return saveSession(data);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token'); // the old token must not stay behind for the next person
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        login,
        register,
        logout
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
