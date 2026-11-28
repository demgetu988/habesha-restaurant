import asyncHandler from 'express-async-handler';
import pool from '../config/db.js';
import { sendOrderPlacedEmails, sendOrderStatusEmail } from '../utils/orderMailer.js';

const STATUSES = ['Pending', 'Approved', 'Completed', 'Rejected', 'Cancelled'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const clean = (value, max) => String(value ?? '').trim().slice(0, max);

// order_items may come back from MySQL as a JSON string or as an already-parsed array
const parseItems = (raw) => {
  try {
    const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

const normalizeItems = (items) =>
  items.map((i) => ({
    menuItemId: i.menuItemId ?? null,
    name: clean(i.name, 150) || 'Menu Item',
    price: Number(i.price) || 0,
    quantity: Math.max(parseInt(i.quantity, 10) || 1, 1)
  }));

// @desc    Create new order, save it, then email the customer and the hotel
// @route   POST /api/orders
// @access  Private
export const addOrderItems = asyncHandler(async (req, res) => {
  const body = req.body || {};

  if (!Array.isArray(body.orderItems) || body.orderItems.length === 0) {
    res.status(400);
    throw new Error('No order items');
  }

  const city = clean(body.city, 100);
  const address = clean(body.specificAddress, 255);
  const paymentMethod = clean(body.paymentMethod, 50);
  if (!city || !address || !paymentMethod) {
    res.status(400);
    throw new Error('Please provide delivery city, address, and payment method');
  }

  const phone = clean(body.customerPhone, 30);
  if (!phone) {
    res.status(400);
    throw new Error('Please enter your phone number.');
  }

  // Email: the one typed at checkout, otherwise the account email
  const email = clean(body.customerEmail || req.user?.email, 150);
  if (email && !EMAIL_RE.test(email)) {
    res.status(400);
    throw new Error('Please enter a valid email.');
  }

  const items = normalizeItems(body.orderItems);
  const computedTotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const total = Number(body.totalPrice) > 0 ? Number(body.totalPrice) : computedTotal;

  const customerName = clean(body.customerName || body.customer || req.user?.name, 100) || 'Customer';
  const notes = clean(body.notes, 500);
  const userId = req.user ? req.user.id : null;

  const [result] = await pool.query(
    `INSERT INTO orders
       (user_id, order_items, total_price, city, specific_address, payment_method, status,
        customer_name, customer_phone, customer_email, notes)
     VALUES (?, ?, ?, ?, ?, ?, 'Pending', ?, ?, ?, ?)`,
    [userId, JSON.stringify(items), total, city, address, paymentMethod,
     customerName, phone, email || null, notes || null]
  );

  if (!result.insertId) {
    res.status(400);
    throw new Error('Failed to create order');
  }

  // Emails run in the background; they never fail the order
  sendOrderPlacedEmails({
    id: result.insertId,
    customer_name: customerName,
    customer_phone: phone,
    customer_email: email,
    items,
    total,
    city,
    address,
    payment_method: paymentMethod,
    notes
  });

  // _id / id / orderNumber let the frontend (orderService) keep the real database id
  res.status(201).json({
    success: true,
    orderId: result.insertId,
    _id: result.insertId,
    id: result.insertId,
    orderNumber: result.insertId,
    message: 'Order placed successfully!'
  });
});

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
export const getMyOrders = asyncHandler(async (req, res) => {
  const [orders] = await pool.query('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
  res.status(200).json(orders);
});

// @desc    Get all orders (Admin view)
// @route   GET /api/orders
// @access  Private/Admin
export const getOrders = asyncHandler(async (req, res) => {
  const [orders] = await pool.query('SELECT * FROM orders ORDER BY created_at DESC');
  res.status(200).json({
    success: true,
    data: orders
  });
});

// @desc    Admin changes the order status; the customer gets an email for Approved / Completed / Rejected
// @route   PATCH /api/orders/:id/status
// @access  Private/Admin
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const status = clean(req.body?.status, 20);
  if (!STATUSES.includes(status)) {
    res.status(400);
    throw new Error('Invalid status.');
  }

  const [found] = await pool.query(
    `SELECT o.*, u.email AS account_email
     FROM orders o LEFT JOIN users u ON u.id = o.user_id
     WHERE o.id = ?`,
    [req.params.id]
  );
  if (!found.length) {
    res.status(404);
    throw new Error('Order not found.');
  }
  const order = found[0];

  await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, order.id]);

  if (status !== order.status) {
    sendOrderStatusEmail(
      {
        id: order.id,
        customer_name: order.customer_name || 'Customer',
        customer_email: order.customer_email || order.account_email,
        items: normalizeItems(parseItems(order.order_items)),
        total: order.total_price,
        city: order.city,
        address: order.specific_address,
        payment_method: order.payment_method,
        notes: order.notes
      },
      status
    );
  }

  res.json({ message: 'Updated.' });
});
