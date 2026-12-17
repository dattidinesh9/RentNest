import { Router } from 'express';
import { Enquiry, Property, Notification } from '../models/index.js';
import { authenticate, allowRoles } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : req.user.role === 'owner' ? { owner: req.user.id } : { tenant: req.user.id };
    const items = await Enquiry.find(filter).populate('tenant', 'name email phone').populate('owner', 'name email phone').populate('property', 'title city rent deposit images').sort({ updatedAt: -1 });
    res.json({ items });
  } catch (error) { next(error); }
});

router.post('/', allowRoles('tenant'), async (req, res, next) => {
  try {
    const property = await Property.findOne({ _id: req.body.propertyId, verificationStatus: 'approved', available: true });
    if (!property) return res.status(404).json({ message: 'This property is not currently available.' });
    if (typeof req.body.message !== 'string' || !req.body.message.trim()) return res.status(400).json({ message: 'Please write a message to the owner.' });
    const existing = await Enquiry.findOne({ tenant: req.user.id, property: property.id, status: 'pending' });
    if (existing) return res.status(409).json({ message: 'You already have a pending enquiry for this property.' });
    const enquiry = await Enquiry.create({ tenant: req.user.id, owner: property.owner, property: property.id, message: req.body.message });
    await Notification.create({ user: property.owner, title: 'New rental enquiry', body: `${req.user.name} is interested in ${property.title}.`, link: '/owner/enquiries' });
    res.status(201).json({ enquiry });
  } catch (error) { next(error); }
});

router.patch('/:id', allowRoles('owner'), async (req, res, next) => {
  try {
    const enquiry = await Enquiry.findOne({ _id: req.params.id, owner: req.user.id });
    if (!enquiry) return res.status(404).json({ message: 'Enquiry not found.' });
    const { status, ownerResponse } = req.body;
    if (status !== undefined && !['pending', 'accepted', 'rejected', 'closed'].includes(status)) return res.status(400).json({ message: 'Invalid enquiry status.' });
    if (status !== undefined) enquiry.status = status;
    if (ownerResponse !== undefined) enquiry.ownerResponse = String(ownerResponse).trim();
    await enquiry.save();
    await Notification.create({ user: enquiry.tenant, title: 'Enquiry updated', body: `The owner has updated your enquiry to ${enquiry.status}.`, link: '/tenant/enquiries' });
    res.json({ enquiry });
  } catch (error) { next(error); }
});

export default router;
