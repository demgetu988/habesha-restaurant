import express from 'express';
import asyncHandler from 'express-async-handler';
import pool from '../config/db.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// name and description are stored as JSON text: {"en":"...","amh":"...","oro":"..."}
const toLang = (value) => {
  let v = value;
  if (typeof v === 'string') {
    try {
      v = JSON.parse(v);
    } catch {
      return { en: v, amh: '', oro: '' };
    }
  }
  if (v && typeof v === 'object') {
    return { en: String(v.en || ''), amh: String(v.amh || ''), oro: String(v.oro || '') };
  }
  return { en: '', amh: '', oro: '' };
};

const hasText = (lang) => Boolean(lang.en || lang.amh || lang.oro);

const formatFood = (row) => ({
  id: row.id,
  _id: row.id,
  name: toLang(row.name),
  description: toLang(row.description),
  category: row.category,
  price: Number(row.price),
  image: row.image,
  created_at: row.created_at,
});

// Checks what the admin page sends and returns the values for the SQL query
const readFood = (req, res) => {
  const body = req.body || {};
  const name = toLang(body.name);
  const description = toLang(body.description);
  const category = String(body.category || '').trim().slice(0, 100);
  const price = Number(body.price);
  const image = String(body.image || '').trim().slice(0, 255) || null;

  if (!hasText(name)) {
    res.status(400);
    throw new Error('Dish name is required');
  }
  if (!category) {
    res.status(400);
    throw new Error('Category is required');
  }
  if (!Number.isFinite(price) || price < 0) {
    res.status(400);
    throw new Error('Price must be a number');
  }

  return [
    JSON.stringify(name),
    hasText(description) ? JSON.stringify(description) : null,
    category,
    price,
    image,
  ];
};

const readId = (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(400);
    throw new Error('Invalid dish id');
  }
  return id;
};

// GET /api/foods   (public: the user site reads the menu here)
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const category = String(req.query.category || '').trim();
    const [rows] = category
      ? await pool.query('SELECT * FROM foods WHERE LOWER(category) = LOWER(?) ORDER BY id DESC', [category])
      : await pool.query('SELECT * FROM foods ORDER BY id DESC');
    res.json(rows.map(formatFood));
  })
);

// POST /api/foods   (admin only)
router.post(
  '/',
  protect,
  admin,
  asyncHandler(async (req, res) => {
    const values = readFood(req, res);
    const [result] = await pool.query(
      'INSERT INTO foods (name, description, category, price, image) VALUES (?, ?, ?, ?, ?)',
      values
    );
    const [rows] = await pool.query('SELECT * FROM foods WHERE id = ?', [result.insertId]);
    res.status(201).json(formatFood(rows[0]));
  })
);

// PUT /api/foods/:id   (admin only)
router.put(
  '/:id',
  protect,
  admin,
  asyncHandler(async (req, res) => {
    const id = readId(req, res);
    const [found] = await pool.query('SELECT id FROM foods WHERE id = ?', [id]);
    if (!found.length) {
      res.status(404);
      throw new Error('Dish not found');
    }
    const values = readFood(req, res);
    await pool.query(
      'UPDATE foods SET name = ?, description = ?, category = ?, price = ?, image = ? WHERE id = ?',
      [...values, id]
    );
    const [rows] = await pool.query('SELECT * FROM foods WHERE id = ?', [id]);
    res.json(formatFood(rows[0]));
  })
);

// DELETE /api/foods/:id   (admin only)
router.delete(
  '/:id',
  protect,
  admin,
  asyncHandler(async (req, res) => {
    const id = readId(req, res);
    const [result] = await pool.query('DELETE FROM foods WHERE id = ?', [id]);
    if (!result.affectedRows) {
      res.status(404);
      throw new Error('Dish not found');
    }
    res.json({ message: 'Dish deleted' });
  })
);

export default router;