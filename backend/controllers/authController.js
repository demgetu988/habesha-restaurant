import asyncHandler from 'express-async-handler';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';
import { sendWelcomeEmail } from '../utils/sendEmail.js';
import { getJwtSecret } from '../utils/jwtSecret.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Helper to generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, getJwtSecret(), {
    expiresIn: '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = asyncHandler(async (req, res) => {
  const name = String(req.body?.name ?? '').trim();
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');

  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Please fill in all fields (name, email, password)');
  }
  if (!EMAIL_RE.test(email)) {
    res.status(400);
    throw new Error('Please enter a valid email address');
  }
  if (password.length < 6) {
    res.status(400);
    throw new Error('Password must be at least 6 characters');
  }

  // Check if user already exists (not case sensitive)
  const [existingUsers] = await pool.query('SELECT id FROM users WHERE LOWER(email) = ?', [email]);
  if (existingUsers.length > 0) {
    res.status(400);
    throw new Error('User already exists with this email');
  }

  // Hash password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  // Insert user into MySQL (the role is never taken from the request: the database default is used)
  const [result] = await pool.query(
    'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
    [name, email, hashedPassword]
  );

  if (result.insertId) {
    // Real welcome email. Not awaited: a slow or failed email must never block sign-up.
    sendWelcomeEmail({ name, email });

    res.status(201).json({
      _id: result.insertId,
      name,
      email,
      role: 'customer',
      token: generateToken(result.insertId),
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data received');
  }
});

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = asyncHandler(async (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');

  if (!email || !password) {
    res.status(400);
    throw new Error('Please provide both email and password');
  }

  // Find user by email (not case sensitive)
  const [users] = await pool.query('SELECT * FROM users WHERE LOWER(email) = ?', [email]);
  const user = users[0];

  if (user && (await bcrypt.compare(password, user.password))) {
    res.status(200).json({
      _id: user.id,
      name: user.name,
      email: user.email,
      role: user.role || 'customer',
      token: generateToken(user.id),
    });
  } else {
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
export const getUserProfile = asyncHandler(async (req, res) => {
  const [users] = await pool.query('SELECT id, name, email, created_at FROM users WHERE id = ?', [req.user.id]);
  const user = users[0];

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  res.status(200).json(user);
});