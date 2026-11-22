import User from '../models/User.js';
import generateToken from '../utils/generateToken.js'; // Your JWT generator utility

export const registerUserService = async (name, email, password) => {
  // Check if user already exists
  const userExists = await User.findOne({ where: { email } });
  if (userExists) {
    throw new Error('User already exists');
  }

  // Create user (password hashing is handled automatically by model hook)
  const user = await User.create({
    name,
    email,
    password,
  });

  if (user) {
    return {
      _id: user.id, // Keep _id mapping so frontend expectations don't break
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
      token: generateToken(user.id),
    };
  } else {
    throw new Error('Invalid user data');
  }
};

export const loginUserService = async (email, password) => {
  // Find user by email in MySQL
  const user = await User.findOne({ where: { email } });

  // Check user and password match using model method
  if (user && (await user.matchPassword(password))) {
    return {
      _id: user.id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
      token: generateToken(user.id),
    };
  } else {
    throw new Error('Invalid email or password');
  }
};

export const getUserProfileService = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: { exclude: ['password'] } // Do not return password hash
  });

  if (!user) {
    throw new Error('User not found');
  }

  return {
    _id: user.id,
    name: user.name,
    email: user.email,
    isAdmin: user.isAdmin,
  };
};