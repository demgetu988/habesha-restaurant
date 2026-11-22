// backend/routes/contentRoutes.js
// Website content edited from the admin page (Admin > Site Content).
//   GET    /api/content        everyone: all saved sections
//   PUT    /api/content/:key   admin only: save one section
//   DELETE /api/content/:key   admin only: go back to the built-in default of that section
import express from 'express';
import pool from '../config/db.js';
import { requireAdmin } from '../middleware/requireAdmin.js';

const router = express.Router();

const ALLOWED_KEYS = ['hero', 'categories', 'groups', 'events', 'rooms', 'about', 'gallery', 'footer'];
const URL_FIELDS = new Set([
  'image', 'link', 'path', 'facebook', 'twitter', 'instagram', 'youtube', 'privacyLink', 'termsLink'
]);
const MAX_TEXT = 3000;
const MAX_ITEMS = 40;

// Only normal web / site links. Blocks "javascript:" and similar tricks.
const safeUrl = (value) => {
  const v = String(value ?? '').trim();
  if (!v) return '';
  if (v.startsWith('/') || v.startsWith('#')) return v.slice(0, 2000);
  if (/^https?:\/\//i.test(v)) return v.slice(0, 2000);
  if (/^(mailto|tel):/i.test(v)) return v.slice(0, 300);
  return '';
};

const sanitize = (value, key = '', depth = 0) => {
  if (depth > 5) return undefined;
  if (typeof value === 'string') {
    return URL_FIELDS.has(key) ? safeUrl(value) : value.trim().slice(0, MAX_TEXT);
  }
  if (typeof value === 'number') return Number.isFinite(value) ? value : undefined;
  if (typeof value === 'boolean') return value;
  if (Array.isArray(value)) {
    return value
      .slice(0, MAX_ITEMS)
      .map((item) => sanitize(item, key === 'images' ? 'image' : '', depth + 1))
      .filter((item) => item !== undefined && item !== '');
  }
  if (value && typeof value === 'object') {
    const out = {};
    Object.keys(value)
      .slice(0, 40)
      .forEach((k) => {
        if (!/^[A-Za-z0-9_]{1,40}$/.test(k)) return;
        const clean = sanitize(value[k], k, depth + 1);
        if (clean !== undefined) out[k] = clean;
      });
    return out;
  }
  return undefined;
};

// Public: the website reads this
router.get('/', async (req, res) => {
  res.set('Cache-Control', 'no-cache');
  try {
    const [rows] = await pool.query('SELECT content_key, content_json FROM site_content');
    const result = {};
    rows.forEach((row) => {
      try {
        result[row.content_key] =
          typeof row.content_json === 'string' ? JSON.parse(row.content_json) : row.content_json;
      } catch (e) {
        /* damaged row: ignore it, the website falls back to the default */
      }
    });
    return res.json(result);
  } catch (error) {
    console.warn('site_content table not available (run sql/site_content.sql):', error.message);
    return res.json({});
  }
});

// Admin: save one section
router.put('/:key', requireAdmin, async (req, res) => {
  const { key } = req.params;
  if (!ALLOWED_KEYS.includes(key)) {
    return res.status(404).json({ message: 'Unknown content section.' });
  }

  const value = sanitize(req.body?.value);
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return res.status(400).json({ message: 'Invalid content.' });
  }

  try {
    await pool.query(
      'INSERT INTO site_content (content_key, content_json) VALUES (?, ?) ON DUPLICATE KEY UPDATE content_json = VALUES(content_json)',
      [key, JSON.stringify(value)]
    );
    return res.json({ key, value });
  } catch (error) {
    console.error('Could not save site content:', error.message);
    return res.status(500).json({ message: 'Could not save. Did you run sql/site_content.sql?' });
  }
});

// Admin: go back to the original text of one section
router.delete('/:key', requireAdmin, async (req, res) => {
  const { key } = req.params;
  if (!ALLOWED_KEYS.includes(key)) {
    return res.status(404).json({ message: 'Unknown content section.' });
  }
  try {
    await pool.query('DELETE FROM site_content WHERE content_key = ?', [key]);
    return res.json({ key, reset: true });
  } catch (error) {
    console.error('Could not reset site content:', error.message);
    return res.status(500).json({ message: 'Could not reset this section.' });
  }
});

export default router;