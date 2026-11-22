import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import User from './User.js';
import Food from './Food.js';

// 1. Order Header Model
export const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  total: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      notNull: { msg: 'Total order price is required' }
    }
  },
  address: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Delivery address is required' }
    }
  },
  status: {
    type: DataTypes.ENUM('pending', 'confirmed', 'preparing', 'ready', 'delivered'),
    defaultValue: 'pending',
    allowNull: false,
  },
  paymentMethod: {
    type: DataTypes.ENUM('cash', 'card', 'mobile_money'),
    defaultValue: 'cash',
    allowNull: false,
  }
}, {
  timestamps: true
});

// 2. Order Items Model (Maps the sub-array from MongoDB to a relational table)
export const OrderItem = sequelize.define('OrderItem', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: { args: [1], msg: 'Quantity cannot be less than 1' }
    }
  }
}, {
  timestamps: false
});

// --- Establish Database Relations ---

// An Order belongs to a User
Order.belongsTo(User, { foreignKey: { allowNull: false }, onDelete: 'CASCADE' });
User.hasMany(Order, { foreignKey: { allowNull: false } });

// An Order has many OrderItems, and an OrderItem belongs to an Order
Order.hasMany(OrderItem, { as: 'items', foreignKey: { allowNull: false }, onDelete: 'CASCADE' });
OrderItem.belongsTo(Order, { foreignKey: { allowNull: false } });

// An OrderItem references a Food product
OrderItem.belongsTo(Food, { foreignKey: { allowNull: false } });
Food.hasMany(OrderItem, { foreignKey: { allowNull: false } });

export default Order;