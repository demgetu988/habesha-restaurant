import { Order, OrderItem } from '../models/Order.js';
import Food from '../models/Food.js';
import User from '../models/User.js';
import sequelize from '../config/database.js';

export const createOrderService = async (userId, orderData) => {
  const { items, total, address, paymentMethod } = orderData;

  if (!items || items.length === 0) {
    throw new Error('No order items provided');
  }

  // Use a transaction to ensure both order header and items are saved together
  const order = await sequelize.transaction(async (t) => {
    // 1. Create the main Order header (mapping user to UserId)
    const newOrder = await Order.create({
      UserId: userId,
      total,
      address,
      paymentMethod: paymentMethod || 'cash'
    }, { transaction: t });

    // 2. Map and bulk insert order items
    const orderItemsData = items.map(item => ({
      OrderId: newOrder.id,
      FoodId: item.food || item.FoodId,
      quantity: item.quantity
    }));

    await OrderItem.bulkCreate(orderItemsData, { transaction: t });

    // 3. Return the fully populated order
    return await Order.findByPk(newOrder.id, {
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [{ model: Food, attributes: ['id', 'name', 'price', 'image'] }]
        }
      ],
      transaction: t
    });
  });

  return order;
};

export const getOrdersByUserService = async (userId) => {
  return await Order.findAll({
    where: { UserId: userId },
    include: [
      {
        model: OrderItem,
        as: 'items',
        include: [{ model: Food, attributes: ['id', 'name', 'price', 'image'] }]
      }
    ],
    order: [['createdAt', 'DESC']]
  });
};

export const getOrderByIdService = async (orderId, userId, isAdmin = false) => {
  const order = await Order.findByPk(orderId, {
    include: [
      {
        model: OrderItem,
        as: 'items',
        include: [{ model: Food, attributes: ['id', 'name', 'price', 'image'] }]
      },
      {
        model: User,
        attributes: ['id', 'name', 'email']
      }
    ]
  });

  if (!order) {
    throw new Error('Order not found');
  }

  // Security: Check if order belongs to the user requesting it or if they are admin
  const isOwner = order.UserId === userId;
  if (!isOwner && !isAdmin) {
    throw new Error('Not authorized to view this order');
  }

  return order;
};

export const updateOrderStatusService = async (orderId, status) => {
  const order = await Order.findByPk(orderId);

  if (!order) {
    throw new Error('Order not found');
  }

  order.status = status;
  await order.save();

  // Return updated order with associations
  return await Order.findByPk(orderId, {
    include: [
      {
        model: OrderItem,
        as: 'items',
        include: [{ model: Food, attributes: ['id', 'name', 'price', 'image'] }]
      }
    ]
  });
};