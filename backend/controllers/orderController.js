import asyncHandler from 'express-async-handler';
import pool from '../config/db.js';

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
export const addOrderItems = asyncHandler(async (req, res) => {
  const { orderItems, totalPrice, city, specificAddress, paymentMethod } = req.body;

  if (!orderItems || orderItems.length === 0) {
    res.status(400);
    throw new Error('No order items');
  }

  if (!city || !specificAddress || !paymentMethod) {
    res.status(400);
    throw new Error('Please provide delivery city, address, and payment method');
  }

  const userId = req.user ? req.user.id : null;

  const [result] = await pool.query(
    `INSERT INTO orders (user_id, order_items, total_price, city, specific_address, payment_method, status) 
     VALUES (?, ?, ?, ?, ?, ?, 'Pending')`,
    [userId, JSON.stringify(orderItems), totalPrice, city, specificAddress, paymentMethod]
  );

  if (result.insertId) {
    res.status(201).json({
      success: true,
      orderId: result.insertId,
      message: 'Order placed successfully!',
    });
  } else {
    res.status(400);
    throw new Error('Failed to create order');
  }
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