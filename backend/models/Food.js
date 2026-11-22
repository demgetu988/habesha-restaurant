import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

// name / description are stored as JSON: { en: '...', amh: '...', oro: '...' }
// Old rows that still hold a plain string are converted on read, so nothing breaks during migration.
const toLang = (v) => {
  if (v && typeof v === 'object') return { en: v.en || '', amh: v.amh || '', oro: v.oro || '' };
  if (typeof v === 'string') {
    try {
      const parsed = JSON.parse(v);
      if (parsed && typeof parsed === 'object') return toLang(parsed);
    } catch (e) { /* plain text */ }
    return { en: v, amh: '', oro: '' };
  }
  return { en: '', amh: '', oro: '' };
};

const Food = sequelize.define('Food', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  name: {
    type: DataTypes.JSON,
    allowNull: false,
    get() { return toLang(this.getDataValue('name')); },
    set(value) { this.setDataValue('name', toLang(value)); },
    validate: {
      hasEnglish(value) {
        if (!toLang(value).en.trim()) throw new Error('English food name is required');
      }
    }
  },
  description: {
    type: DataTypes.JSON,
    get() { return toLang(this.getDataValue('description')); },
    set(value) { this.setDataValue('description', toLang(value)); },
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      notNull: { msg: 'Price is required' }
    }
  },
  // Was an ENUM that did not match the admin dropdown (e.g. 'Beef Dishes', 'Hot Drinks', 'Pizza'),
  // so saving those categories failed. A plain string accepts every category the admin offers.
  category: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Category is required' }
    }
  },
  image: {
    type: DataTypes.STRING,
    defaultValue: 'https://via.placeholder.com/150'
  },
  featured: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  timestamps: true
});

export default Food;