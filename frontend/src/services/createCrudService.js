import api from './api';

// Same pattern as orderService: try the backend first, fall back to localStorage.
export const createCrudService = ({ storageKey, endpoint, prefix }) => {
  const idOf = (record) => String(record._id || record.id);

  const readLocal = () => {
    try {
      const stored = localStorage.getItem(storageKey);
      const parsed = stored ? JSON.parse(stored) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  };

  const writeLocal = (list) => localStorage.setItem(storageKey, JSON.stringify(list));

  return {
    create: async (data) => {
      const now = new Date();
      const record = {
        _id: `${prefix}-${now.getTime()}`,
        createdAt: now.toISOString(),
        ...data
      };

      let saved = record;
      try {
        const response = await api.post(endpoint, record);
        const apiData = response?.data && typeof response.data === 'object' ? response.data : {};
        saved = { ...record, ...apiData };
      } catch (error) {
        console.warn(`Backend offline, saving ${prefix} locally.`);
      }

      writeLocal([saved, ...readLocal()]);
      return saved;
    },

    // For public forms (Contact): the server must accept it, otherwise the error is thrown
    // so the visitor sees it. Nothing is silently saved in the browser only.
    send: async (data) => {
      const now = new Date();
      const record = {
        _id: `${prefix}-${now.getTime()}`,
        createdAt: now.toISOString(),
        ...data
      };
      const response = await api.post(endpoint, record);
      const apiData = response?.data && typeof response.data === 'object' ? response.data : {};
      const saved = { ...record, ...apiData };
      writeLocal([saved, ...readLocal()]);
      return saved;
    },

    getAll: async () => {
      const local = readLocal();
      try {
        const response = await api.get(endpoint);
        const apiList = response?.data || response;
        if (Array.isArray(apiList) && apiList.length > 0) {
          const merged = [
            ...local,
            ...apiList.filter((a) => !local.some((l) => idOf(l) === idOf(a)))
          ];
          writeLocal(merged);
          return merged;
        }
      } catch (error) {
        // use local data
      }
      return local;
    },

    update: async (id, changes) => {
      try {
        await api.patch(`${endpoint}/${id}`, changes);
      } catch (error) {
        // backend offline: local update below still applies
      }
      writeLocal(
        readLocal().map((r) => (idOf(r) === String(id) ? { ...r, ...changes } : r))
      );
      return true;
    },

    remove: async (id) => {
      try {
        await api.delete(`${endpoint}/${id}`);
      } catch (error) {
        // backend offline
      }
      writeLocal(readLocal().filter((r) => idOf(r) !== String(id)));
      return true;
    }
  };
};
