import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { User } from '../models/index.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, message: { message: 'Too many sign-in attempts. Please wait and try again.' } });

function tokenFor(user) {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured.');
  return jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
}

function publicUser(user) {
  const data = user.toJSON();
  delete data.passwordHash;
  return data;
}

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, role = 'tenant' } = req.body;
    if (typeof name !== 'string' || !name.trim() || typeof email !== 'string' || !email.trim() || typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ message: 'Name, email, and a password of at least 8 characters are required.' });
    }
    if (!['tenant', 'owner'].includes(role)) return res.status(400).json({ message: 'Choose tenant or owner to register.' });
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, passwordHash, role });
    res.status(201).json({ token: tokenFor(user), user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'An account with this email already exists.' });
    next(error);
  }
});

router.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const user = await User.findOne({
      email: normalizedEmail
    }).select('+passwordHash');
    if (!user || !user.active || !await bcrypt.compare(String(password || ''), user.passwordHash)) {
      return res.status(401).json({ message: 'Email or password is incorrect.' });
    }
    res.json({ token: tokenFor(user), user: publicUser(user) });
  } catch (error) { next(error); }
});
// Change Email and Password API

router.put('/change-credentials', authenticate, async (req, res, next) => {
  try {
    const { currentPassword, newEmail, newPassword } = req.body;

    if (
      !currentPassword ||
      !newEmail ||
      !newPassword
    ) {
      return res.status(400).json({
        message: 'All fields are required.'
      });
    }

    const email = String(newEmail).trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        message: 'Please enter a valid email.'
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: 'Password must contain at least 8 characters.'
      });
    }

    const user = await User.findById(req.user._id)
      .select('+passwordHash');

    if (!user || !user.active) {
      return res.status(404).json({
        message: 'User not found.'
      });
    }

    const isMatch = await bcrypt.compare(
      currentPassword,
      user.passwordHash
    );

    if (!isMatch) {
      return res.status(401).json({
        message: 'Current password is incorrect.'
      });
    }

    const existingUser = await User.findOne({
      email,
      _id: { $ne: user._id }
    });

    if (existingUser) {
      return res.status(409).json({
        message: 'This email is already registered.'
      });
    }

    user.email = email;
    user.passwordHash = await bcrypt.hash(newPassword, 12);

    await user.save();

    res.json({
      success: true,
      message: 'Email and password updated successfully. Please log in again.'
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'This email is already registered.'
      });
    }

    next(error);
  }
});
router.get('/me', authenticate, (req, res) => res.json({ user: req.user }));

export default router;
