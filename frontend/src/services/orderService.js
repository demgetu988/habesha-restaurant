import api from './api';

const ORDERS_STORAGE_KEY = 'habesha_orders';

export const orderService = {
  // Create a new food order from the customer checkout
  create: async (orderData) => {
    const currentOrders = orderService._getLocalOrders();

    // Ordinary order number: 1, 2, 3 ... (never repeats, even if orders are removed)
    const highestNumber = currentOrders.reduce(
      (max, o) => Math.max(max, Number(o.orderNumber) || 0),
      currentOrders.length
    );

    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    // local time (not UTC), e.g. "2026-11-06 22:07"
    const localDate = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

    const newOrder = {
      _id: `ORD-${now.getTime()}`,
      orderNumber: highestNumber + 1,
      createdAt: now.toISOString(),
      date: localDate,
      status: 'Pending',
      ...orderData
    };

    try {
      const response = await api.post('/orders', newOrder);
      const apiData = response?.data && typeof response.data === 'object' ? response.data : {};

      // Merge so the customer name, food names and prices we collected at checkout
      // are never lost, even if the backend returns fewer fields.
      const savedOrder = { ...newOrder, ...apiData };

      localStorage.setItem(
        ORDERS_STORAGE_KEY,
        JSON.stringify([savedOrder, ...currentOrders])
      );
      return savedOrder;
    } catch (error) {
      console.warn('Backend API offline, saving order locally.');
      localStorage.setItem(
        ORDERS_STORAGE_KEY,
        JSON.stringify([newOrder, ...currentOrders])
      );
      return newOrder;
    }
  },

  // Fetch all orders for Admin & Profile
  getAllOrders: async () => {
    try {
      const response = await api.get('/orders');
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
      await api.patch(`/orders/${id}/status`, { status: newStatus });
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
