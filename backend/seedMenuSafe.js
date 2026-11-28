import fs from 'fs';
import pool from './db.js'; // change the path if your db.js is elsewhere (for example ./config/db.js)

const menu = JSON.parse(
  fs.readFileSync(new URL('./data/menu.json', import.meta.url), 'utf8')
);

// name and description are stored as JSON text in your foods table
const toJson = (value) => {
  if (value == null || value === '') return null;
  return typeof value === 'string' ? JSON.stringify({ en: value }) : JSON.stringify(value);
};

try {
  const [[{ total }]] = await pool.query('SELECT COUNT(*) AS total FROM foods');
  if (total > 0) {
    console.log(`foods already has ${total} rows. Nothing was changed.`);
    process.exit(0);
  }

  for (const item of menu) {
    await pool.query(
      'INSERT INTO foods (category, price, image, name, description) VALUES (?, ?, ?, ?, ?)',
      [item.category, item.price, item.image || null, toJson(item.name), toJson(item.description)]
    );
  }

  console.log(`Added ${menu.length} menu items.`);
  process.exit(0);
} catch (error) {
  console.error('Seed error:', error.message);
  process.exit(1);
}