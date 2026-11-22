import jwt from 'jsonwebtoken';

/**
 * Generates a signed JWT access token for authentication
 * @param {string} id - The MongoDB User ID string
 * @returns {string} - Signed JWT token
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d', // Session stays valid for 30 days
  });
};

export default generateToken;