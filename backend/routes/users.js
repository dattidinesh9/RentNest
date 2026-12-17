import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { User, Notification } from '../models/index.js';
import { authenticate, allowRoles } from '../middleware/auth.js';
import { profileImage } from '../middleware/upload.js';

const router = Router();

router.patch('/me', authenticate, profileImage, async (req, res, next) => {
  try {
    const { name, phone, currentPassword, newPassword } = req.body;
    if (name !== undefined) {
      if (!String(name).trim()) return res.status(400).json({ message: 'Name cannot be empty.' });
      req.user.name = String(name).trim();
    }
    if (phone !== undefined) {
      const updatedPhone = String(phone).trim();
      req.user.phone = updatedPhone;
    }
    if (req.file) req.user.avatar = `/uploads/${req.file.filename}`;
    if (newPassword) {
      const user = await User.findById(req.user.id).select('+passwordHash');
      if (!currentPassword || !await bcrypt.compare(currentPassword, user.passwordHash)) return res.status(400).json({ message: 'Current password is incorrect.' });
      if (String(newPassword).length < 8) return res.status(400).json({ message: 'New password must be at least 8 characters.' });
      user.name = req.user.name;
      user.phone = req.user.phone;
      user.avatar = req.user.avatar;
      user.passwordHash = await bcrypt.hash(newPassword, 12);
      await user.save();
      return res.json({ user: user.toJSON(), message: 'Profile and password updated.' });
    }
    await req.user.save();
    res.json({ user: req.user });
  } catch (error) { next(error); }
});

router.get('/me/notifications', authenticate, async (req, res, next) => {
  try {
    const [items, unread] = await Promise.all([
      Notification.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(30),
      Notification.countDocuments({ user: req.user.id, readAt: null })
    ]);
    res.json({ items, unread });
  } catch (error) { next(error); }
});

router.patch('/me/notifications/read', authenticate, async (req, res, next) => {
  try {
    await Notification.updateMany({ user: req.user.id, readAt: null }, { readAt: new Date() });
    res.json({ message: 'Notifications marked as read.' });
  } catch (error) { next(error); }
});

router.get('/', authenticate, allowRoles('admin'), async (req, res, next) => {
  try {
    const { role, search = '', page = '1', limit = '20' } = req.query;
    const filter = {};
    if (role && role !== 'all') filter.role = role;
    if (search) filter.$or = ['name', 'email'].map((field) => ({ [field]: new RegExp(String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') }));
    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(limit) || 20));
    const [items, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip((pageNumber - 1) * pageSize).limit(pageSize),
      User.countDocuments(filter)
    ]);
    res.json({ items, pagination: { page: pageNumber, limit: pageSize, total, pages: Math.ceil(total / pageSize) } });
  } catch (error) { next(error); }
});

router.patch('/:id/status', authenticate, allowRoles('admin'), async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) return res.status(400).json({ message: 'You cannot suspend your own account.' });
    if (typeof req.body.active !== 'boolean') return res.status(400).json({ message: 'Account status must be provided.' });
    const user = await User.findByIdAndUpdate(req.params.id, { active: req.body.active }, { new: true });
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json({ user });
  } catch (error) { next(error); }
});

export default router;
