// Local helper: set a new password for an existing account (passwords cannot be read back).
// Run from the backend folder:
//   node scripts/resetPassword.js user@example.com NewPassword123
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import pool from '../config/db.js';

const [email, newPassword] = process.argv.slice(2);

if (!email || !newPassword || newPassword.length < 6) {
  console.log('Usage: node scripts/resetPassword.js <email> <new password, at least 6 characters>');
  process.exit(1);
}

const hash = await bcrypt.hash(newPassword, 10);
const [result] = await pool.query('UPDATE users SET password = ? WHERE LOWER(email) = ?', [
  hash,
  email.trim().toLowerCase(),
]);

console.log(result.affectedRows ? `Password updated for ${email}` : `No user found with email ${email}`);
await pool.end();
