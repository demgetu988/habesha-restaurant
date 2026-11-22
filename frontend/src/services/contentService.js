// Loads and saves the website text/photos edited in Admin > Site Content.

const rawBase = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');
const API = rawBase.endsWith('/api') ? rawBase : `${rawBase}/api`;

const LOCAL_KEY = 'site_content_local';   // edits saved in this browser only
const CACHE_KEY = 'site_content_cache';   // last content received from the server

const readJSON = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || {};
  } catch {
    return {};
  }
};

const writeJSON = (key, obj) => {
  try {
    localStorage.setItem(key, JSON.stringify(obj));
  } catch {
    /* storage full or blocked: ignore */
  }
};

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

const authHeaders = () => {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

// The backend expects the section data inside { value: ... }
const send = async (method, key, data) => {
  const res = await fetch(`${API}/content/${key}`, {
    method,
    headers: authHeaders(),
    body: data !== undefined ? JSON.stringify({ value: data }) : undefined
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `Server returned ${res.status}`);
  }
};

export const contentService = {
  // Last server content saved on this device (lets the page paint without a flash)
  getCached() {
    return readJSON(CACHE_KEY);
  },

  // Edits that could not reach the server
  getLocal() {
    return readJSON(LOCAL_KEY);
  },

  // Fresh content from the server. Returns the cached copy if the server is unreachable.
  async fetchServer() {
    try {
      const res = await fetch(`${API}/content`, { cache: 'no-store' });
      if (res.ok) {
        const server = await res.json();
        writeJSON(CACHE_KEY, server);
        return server;
      }
    } catch {
      /* backend not running: fall through */
    }
    return readJSON(CACHE_KEY);
  },

  // Kept for compatibility: server content with browser-only edits on top
  async getAll() {
    const server = await this.fetchServer();
    return { ...server, ...readJSON(LOCAL_KEY) };
  },

  async saveSection(key, data) {
    try {
      await send('PUT', key, data);
      const local = readJSON(LOCAL_KEY);
      delete local[key];
      writeJSON(LOCAL_KEY, local);
      return { savedOn: 'server' };
    } catch (err) {
      writeJSON(LOCAL_KEY, { ...readJSON(LOCAL_KEY), [key]: data });
      return { savedOn: 'browser', reason: err.message };
    }
  },

  async resetSection(key, defaultData) {
    try {
      await send('DELETE', key);
      const local = readJSON(LOCAL_KEY);
      delete local[key];
      writeJSON(LOCAL_KEY, local);
      return { savedOn: 'server' };
    } catch (err) {
      writeJSON(LOCAL_KEY, { ...readJSON(LOCAL_KEY), [key]: defaultData });
      return { savedOn: 'browser', reason: err.message };
    }
  }
};