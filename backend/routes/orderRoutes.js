import express from 'express';
import {
  addOrderItems,
  getMyOrders,
  getOrders,
  updateOrderStatus
} from '../controllers/orderController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// User routes
router.route('/').post(protect, addOrderItems);
router.route('/myorders').get(protect, getMyOrders);

// Admin routes (Protected + Admin check)
router.route('/').get(protect, admin, getOrders);
router.route('/:id/status').patch(protect, admin, updateOrderStatus);

export default router;
