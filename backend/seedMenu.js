import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sequelize from './config/database.js';
import Food from './models/Food.js';
import dotenv from 'dotenv';

dotenv.config();

// Path setups for ES Module file reading
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read and parse menu.json safely
const menuJsonPath = path.join(__dirname, './data/menu.json');
const menuData = JSON.parse(fs.readFileSync(menuJsonPath, 'utf8'));

const seedDatabase = async () => {
  try {
    // 1. Authenticate connection to MySQL database
    await sequelize.authenticate();
    console.log('📦 MySQL Database Connected for Seeding.');

    // 2. Ensure tables are in sync with models
    await sequelize.sync({ alter: true });

    // 3. Clear existing menu items
    await Food.destroy({ where: {}, truncate: false });
    console.log('🗑️ Existing menu data cleared.');

    // 4. Insert new menu data using bulkCreate
    await Food.bulkCreate(menuData);
    console.log('✅ Menu data seeded successfully!');

    // 5. Close connection and exit process cleanly
    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error.message);
    process.exit(1);
  }
};

seedDatabase();