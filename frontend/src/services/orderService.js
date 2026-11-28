import api from './api';

const ORDERS_STORAGE_KEY = 'habesha_orders';

// Same token lookup as roomBookingService, so the server knows who is ordering.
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

const authConfig = () => {
  const token = getToken();
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
};

export const orderService = {
  // Create a new food order from the customer checkout.
  // IMPORTANT: if the server fails, this THROWS, so Checkout shows an error
  // instead of pretending the order was sent (the server is what sends the email).
  create: async (orderData) => {
    const currentOrders = orderService._getLocalOrders();

    const highestNumber = currentOrders.reduce(
      (max, o) => Math.max(max, Number(o.orderNumber) || 0),
      currentOrders.length
    );

    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    // local time (not UTC), e.g. "2026-11-06 22:07"
    const localDate = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

    // No fake "_id" is sent: the database creates the real one.
    const payload = {
      orderNumber: highestNumber + 1,
      createdAt: now.toISOString(),
      date: localDate,
      status: 'Pending',
      ...orderData
    };

    // No try/catch here on purpose: a failed request must reach the Checkout page.
    const response = await api.post('/orders', payload, authConfig());
    const apiData = response?.data && typeof response.data === 'object' ? response.data : {};

    // Keep what we collected at checkout, then let the server's values win (real _id, order number).
    const savedOrder = { ...payload, ...apiData };
    if (!savedOrder._id && !savedOrder.id) savedOrder._id = `ORD-${now.getTime()}`;

    localStorage.setItem(
      ORDERS_STORAGE_KEY,
      JSON.stringify([savedOrder, ...currentOrders])
    );
    return savedOrder;
  },

  // Fetch all orders for Admin & Profile
  getAllOrders: async () => {
    try {
      const response = await api.get('/orders', authConfig());
      const apiOrders = response?.data || response;
      if (Array.isArray(apiOrders) && apiOrders.length > 0) {
        const localOrders = orderService._getLocalOrders();
        const merged = [
          ...localOrders,
          ...apiOrders.filter(
            (ao) =>
              !localOrders.some((lo) => String(lo._id || lo.id) === String(ao._id || ao.id))
          )
        ];
        localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(merged));
        return merged;
      }
    } catch (error) {
      // Fall back to local storage
    }
    return orderService._getLocalOrders();
  },

  // Update order status (Pending -> Approved -> Completed / Rejected)
  updateStatus: async (id, statusPayload) => {
    const newStatus =
      typeof statusPayload === 'object' && statusPayload !== null
        ? statusPayload.status || 'Pending'
        : statusPayload;

    try {
      await api.patch(`/orders/${id}/status`, { status: newStatus }, authConfig());
    } catch (error) {
      // Backend offline: the local update below still applies
    }

    const currentOrders = orderService._getLocalOrders();
    const updatedOrders = currentOrders.map((ord) => {
      const ordId = ord._id || ord.id;
      if (String(ordId) === String(id)) {
        return { ...ord, status: newStatus };
      }
      return ord;
    });

    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updatedOrders));
    return true;
  },

  // Read local storage orders (no fake data)
  _getLocalOrders: () => {
    try {
      const stored = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return Array.isArray(parsed) ? parsed : [];
      }
    } catch (e) {
      console.error('Error reading local orders', e);
    }
    return [];
  }
};

export default orderService;
