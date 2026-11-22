// Shared by the Admin Orders page AND the customer Profile / Orders pages,
// so an order always shows the SAME number and the SAME time everywhere.

export const getOrderId = (order) => order._id || order.id;

// Old orders saved "YYYY-MM-DD HH:mm" in UTC (no timezone). New orders have createdAt.
const parseLegacyDate = (value) => {
  if (typeof value !== 'string') return NaN;
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(value)) {
    return new Date(`${value.replace(' ', 'T')}:00Z`).getTime();
  }
  return new Date(value).getTime();
};

export const getOrderTime = (order) => {
  const fromCreated = order.createdAt ? new Date(order.createdAt).getTime() : NaN;
  if (!Number.isNaN(fromCreated)) return fromCreated;
  const fromDate = parseLegacyDate(order.date || order.timestamp);
  return Number.isNaN(fromDate) ? 0 : fromDate;
};

// Time in the viewer's own timezone, e.g. "Nov 6, 10:07 PM"
export const formatOrderDate = (order) => {
  const time = getOrderTime(order);
  if (!time) return order.date || 'Recent';
  return new Date(time).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
};

// Always pass ALL orders (not a filtered list) so every page gets the same numbers.
//  - New orders keep the orderNumber saved by orderService.create
//  - Old orders without a number get 1, 2, 3 ... in the order they were placed
// Returns a Map: String(orderId) -> number
export const buildOrderNumberMap = (orders = []) => {
  const map = new Map();

  orders
    .map((order, index) => ({ order, index }))
    .filter(({ order }) => Number(order.orderNumber) > 0)
    .forEach(({ order }) => map.set(String(getOrderId(order)), Number(order.orderNumber)));

  orders
    .map((order, index) => ({ order, index }))
    .filter(({ order }) => !(Number(order.orderNumber) > 0))
    .sort((a, b) => getOrderTime(a.order) - getOrderTime(b.order) || b.index - a.index)
    .forEach(({ order }, position) => map.set(String(getOrderId(order)), position + 1));

  return map;
};

/* ------------------------------------------------------------------
   Display helpers shared by Admin Orders, Profile and Orders pages,
   so the food names, customer and amount are identical everywhere.
   ------------------------------------------------------------------ */

export const toNumber = (value) => {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const n = parseFloat(value.replace(/[^0-9.]/g, ''));
    return Number.isNaN(n) ? 0 : n;
  }
  return 0;
};

export const formatETB = (amount) =>
  `${Number(amount).toLocaleString('en-US', { maximumFractionDigits: 2 })} ETB`;

export const getOrderItems = (order) => {
  let items = order.items || order.orderItems || order.cartItems || order.products || order.order_items;
  if (typeof items === 'string') {
    try {
      items = JSON.parse(items);
    } catch (e) {
      items = [];
    }
  }
  return Array.isArray(items) ? items : [];
};

export const getItemName = (item) =>
  item.name ||
  item.title ||
  item.foodName ||
  item.menuItem?.name ||
  item.food?.name ||
  item.product?.name ||
  'Unknown food';

export const getItemQty = (item) => toNumber(item.quantity ?? item.qty ?? 1) || 1;

export const getItemPrice = (item) =>
  toNumber(
    item.price ??
      item.unitPrice ??
      item.menuItem?.price ??
      item.food?.price ??
      item.product?.price ??
      0
  );

export const getCustomerName = (order) => {
  const candidates = [
    order.user?.name,
    order.user?.fullName,
    order.user?.username,
    order.customer?.name,
    order.customerName,
    order.userName,
    typeof order.customer === 'string' ? order.customer : null,
    typeof order.user === 'string' ? order.user : null,
    order.name
  ];
  return candidates.find((c) => typeof c === 'string' && c.trim()) || 'Unknown customer';
};

// "Doro Wat (x2), Injera (x1)"
export const getFoodText = (order) => {
  const items = getOrderItems(order);
  if (items.length > 0) {
    return items.map((i) => `${getItemName(i)} (x${getItemQty(i)})`).join(', ');
  }
  return order.itemsText || 'No items';
};

// Total = sum of (menu price x quantity). Falls back to the saved total.
export const getTotalAmount = (order) => {
  const items = getOrderItems(order);
  const computed = items.reduce((sum, i) => sum + getItemPrice(i) * getItemQty(i), 0);
  if (computed > 0) return computed;
  return toNumber(order.totalPrice ?? order.total_price ?? order.total ?? order.totalAmount ?? 0);
};

const PAYMENT_LABELS = {
  telebirr: 'Telebirr',
  cbe: 'Commercial Bank of Ethiopia',
  mpesa: 'M-Pesa',
  ebirr: 'E-Birr',
  awash: 'Awash Bank',
  dashen: 'Dashen Bank (Amole)',
  cod: 'Cash on Delivery'
};

export const getPaymentLabel = (order) => {
  const id = order.paymentMethod || order.payment_method || order.payment;
  return PAYMENT_LABELS[id] || id || 'Not specified';
};

// Does this order belong to the logged-in user?
// Uses user id first, then email, then (for old orders) the account name.
export const orderBelongsToUser = (order, user) => {
  if (!user) return false;
  const norm = (v) => String(v || '').trim().toLowerCase();

  const userId = user._id || user.id;
  const orderUserId =
    order.user?.id || order.user?._id || order.userId || (typeof order.user === 'string' ? order.user : null);
  if (userId && orderUserId) return String(userId) === String(orderUserId);

  const userEmail = norm(user.email);
  const orderEmail = norm(order.user?.email || order.email || order.customerEmail);
  if (userEmail && orderEmail) return userEmail === orderEmail;

  const userName = norm(user.name || user.fullName);
  return Boolean(userName) && userName === norm(getCustomerName(order));
};
