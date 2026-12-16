import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError, asyncHandler, success } from '../utils/errors.js';

function tokenFor(user) {
  return jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
}
function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role, organization: user.organization, location: user.location };
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, organization = '', location = '' } = req.body;
  if (!name?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '') || !password || password.length < 8 || !['donor', 'claimer'].includes(role)) {
    throw new AppError('Provide a name, valid email, password of at least 8 characters, and donor or claimer role');
  }
  if (await User.exists({ email: email.toLowerCase().trim() })) throw new AppError('An account with that email already exists', 409);
  const user = await User.create({ name: name.trim(), email, password, role, organization, location });
  success(res, { token: tokenFor(user), user: publicUser(user) }, 201);
});

export const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email?.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.comparePassword(req.body.password || ''))) throw new AppError('Invalid email or password', 401);
  success(res, { token: tokenFor(user), user: publicUser(user) });
});

export const me = asyncHandler(async (req, res) => success(res, { user: publicUser(req.user) }));
