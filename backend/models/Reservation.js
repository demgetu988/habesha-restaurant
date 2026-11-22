import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import User from './User.js';

const Reservation = sequelize.define('Reservation', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  date: {
    type: DataTypes.DATEONLY, // Use DATEONLY if you just need the calendar date (YYYY-MM-DD)
    allowNull: false,
    validate: {
      notNull: { msg: 'Reservation date is required' }
    }
  },
  time: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Reservation time slot is required' }
    }
  },
  guests: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      notNull: { msg: 'Number of guests must be specified' },
      min: { args: [1], msg: 'Reservations must be made for at least 1 guest' }
    }
  },
  specialRequests: {
    type: DataTypes.TEXT,
  },
  status: {
    type: DataTypes.ENUM('pending', 'confirmed', 'cancelled'),
    defaultValue: 'pending',
    allowNull: false,
  }
}, {
  timestamps: true // Tracks createdAt and updatedAt fields automatically
});

// --- Establish Database Relations ---
// A Reservation belongs to a User
Reservation.belongsTo(User, { foreignKey: { allowNull: false }, onDelete: 'CASCADE' });
User.hasMany(Reservation, { foreignKey: { allowNull: false } });

export default Reservation;