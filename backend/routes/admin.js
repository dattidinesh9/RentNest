import { Router } from 'express';
import { PropertyReport, User, Property, Notification } from '../models/index.js';
import { authenticate, allowRoles } from '../middleware/auth.js';

const router = Router();
router.use(authenticate, allowRoles('admin'));
router.get('/dashboard', async (_req, res, next) => {
  try {
    const [
      totalUsers,
      totalProperties,
      pendingProperties,
      approvedProperties,
      rejectedProperties,
      totalReports
    ] = await Promise.all([
      User.countDocuments(),
      Property.countDocuments(),
      Property.countDocuments({ verificationStatus: 'pending' }),
      Property.countDocuments({ verificationStatus: 'approved' }),
      Property.countDocuments({ verificationStatus: 'rejected' }),
      PropertyReport.countDocuments()
    ]);

    res.json({
      totalUsers,
      totalProperties,
      pendingProperties,
      approvedProperties,
      rejectedProperties,
      totalReports
    });
  } catch (error) {
    next(error);
  }
});

router.get('/reports', async (_req, res, next) => {
  try {
    const items = await PropertyReport.find().populate('reporter', 'name email').populate('property', 'title city rent deposit images verificationStatus').sort({ createdAt: -1 });
    res.json({ items });
  } catch (error) { next(error); }
});

router.patch('/reports/:id', async (req, res, next) => {
  try {
    const { status, adminNote } = req.body;
    if (!['open', 'resolved', 'dismissed'].includes(status)) return res.status(400).json({ message: 'Choose a valid report status.' });
    const report = await PropertyReport.findByIdAndUpdate(req.params.id, { status, adminNote: String(adminNote || '').trim() }, { new: true })
      .populate('reporter', 'name email').populate('property', 'title city rent deposit images verificationStatus');
    if (!report) return res.status(404).json({ message: 'Report not found.' });
    res.json({ report });
  } catch (error) { next(error); }
});

router.get('/activity', async (_req, res, next) => {
  try {
    const [users, properties, reports] = await Promise.all([
      User.find().select('name email role createdAt').sort({ createdAt: -1 }).limit(6),
      Property.find().select('title city verificationStatus createdAt').sort({ createdAt: -1 }).limit(6),
      PropertyReport.find().populate('reporter', 'name').populate('property', 'title').sort({ createdAt: -1 }).limit(6)
    ]);
    const items = [
      ...users.map((item) => ({ id: `u-${item.id}`, type: 'user', text: `${item.name} joined as a ${item.role}`, date: item.createdAt })),
      ...properties.map((item) => ({ id: `p-${item.id}`, type: 'property', text: `${item.title} was submitted for ${item.city}`, date: item.createdAt })),
      ...reports.map((item) => ({ id: `r-${item.id}`, type: 'report', text: `${item.reporter?.name || 'A user'} reported ${item.property?.title || 'a property'}`, date: item.createdAt }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10);
    res.json({ items });
  } catch (error) { next(error); }
});

router.post('/notify-owner/:propertyId', async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.propertyId);
    if (!property) return res.status(404).json({ message: 'Property not found.' });
    const message = String(req.body.message || '').trim();
    if (!message) return res.status(400).json({ message: 'Enter the requested corrections.' });
    property.verificationStatus = 'pending';
    property.rejectionReason = message;
    await property.save();
    await Notification.create({ user: property.owner, title: 'Corrections requested', body: message, link: '/owner/properties' });
    res.json({ message: 'Correction request sent to the owner.' });
  } catch (error) { next(error); }
});

export default router;
