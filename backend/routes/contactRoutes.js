// backend/routes/contactRoutes.js
// POST /api/contact  ->  real email to the admin + confirmation email to the customer
import express from 'express';
import pool from '../config/db.js';
import { sendContactEmails } from '../utils/sendEmail.js';

const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const LIMIT = 5; // messages per visitor
const WINDOW_MS = 60 * 60 * 1000; // per hour
const visitors = new Map();

const rateLimited = (ip) => {
  const now = Date.now();
  const entry = visitors.get(ip);
  if (!entry || entry.resetAt < now) {
    visitors.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > LIMIT;
};

const clean = (value, max) => String(value ?? '').trim().slice(0, max);

router.post('/', async (req, res) => {
  const { name, email, phone, subject, message } = req.body || {};

  const record = {
    name: clean(name, 100),
    email: clean(email, 150),
    phone: clean(phone, 30),
    subject: clean(subject, 150),
    message: clean(message, 2000)
  };

  if (!record.name || !EMAIL_RE.test(record.email) || record.message.length < 2) {
    return res.status(400).json({ message: 'Please enter your name, a valid email and a message.' });
  }
  if (rateLimited(req.ip)) {
    return res.status(429).json({ message: 'Too many messages. Please try again later.' });
  }

  // Save in MySQL (run sql/contact_messages.sql once to create the table)
  let id = `MSG-${Date.now()}`;
  try {
    const [insert] = await pool.query(
      'INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)',
      [record.name, record.email, record.phone || null, record.subject || null, record.message]
    );
    id = insert.insertId;
  } catch (error) {
    console.error('Could not save the contact message (did you create the contact_messages table?):', error.message);
  }

  const saved = {
    _id: id,
    ...record,
    read: false,
    createdAt: new Date().toISOString()
  };

  const result = await sendContactEmails(saved);

  return res.status(201).json({ ...saved, emailSent: result.adminSent });
});

export default router;
