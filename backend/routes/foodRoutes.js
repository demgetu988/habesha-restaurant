const express = require('express');
const router = express.Router();
const db = require('../config/db'); // Your MySQL connection pool

// GET all foods
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM foods ORDER BY id DESC');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST create food (Admin action)
router.post('/', async (req, res) => {
  const { name, category, price, description, image } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO foods (name, category, price, description, image) VALUES (?, ?, ?, ?, ?)',
      [name, category, price, description, image]
    );
    res.status(201).json({ success: true, message: 'Dish created successfully', id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;