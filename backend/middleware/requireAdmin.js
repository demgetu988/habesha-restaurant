// backend/middleware/requireAdmin.js
// Lets a request through only when it carries a valid login token of a user whose role is 'admin'.
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';

// same rule as controllers/authController.js
const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === 'production') throw new Error('JWT_SECRET is not set on the server');
  return 'fallback_secret';
};

export const requireAdmin = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) {
      return res.status(401).json({ message: 'Please sign in with an admin account.' });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [decoded.id]);
    const user = rows[0];

    if (!user) {
      return res.status(401).json({ message: 'This account no longer exists. Please sign in again.' });
    }
    if (user.role !== 'admin') {
      return res.status(403).json({
        message: 'Admin access only. Your account needs role "admin" (see sql/admin_role.sql).'
      });
    }

    req.user = { id: user.id, name: user.name, email: user.email, role: user.role };
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Your session expired. Please sign in again.' });
  }
};

export default requireAdmin;
