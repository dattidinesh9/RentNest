import { Router } from 'express';
import { Message, User, Property, Enquiry, Notification } from '../models/index.js';
import { authenticate, allowRoles } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);
// Get contacts for messaging
router.get('/contacts', async (req, res, next) => {
  try {
    const filter = req.user.role === 'owner'
      ? { owner: req.user.id }
      : { tenant: req.user.id };

    const enquiries = await Enquiry.find(filter)
      .select('tenant owner');

    const contactIds = enquiries.map(item =>
      req.user.role === 'owner'
        ? item.tenant
        : item.owner
    );

    const uniqueIds = [...new Set(
      contactIds.map(id => id.toString())
    )];

    const contacts = await User.find({
      _id: { $in: uniqueIds },
      active: true
    }).select('name email phone avatar role');

    res.json({ items: contacts });

  } catch (error) {
    next(error);
  }
});
router.get('/', async (req, res, next) => {
  try {
    const items = await Message.find({ $or: [{ sender: req.user.id }, { recipient: req.user.id }] })
      .populate('sender', 'name avatar role').populate('recipient', 'name avatar role').populate('property', 'title')
      .sort({ createdAt: -1 }).limit(300);
    items.reverse();
    res.json({ items });
  } catch (error) { next(error); }
});

router.patch('/read', async (req, res, next) => {
  try {
    const filter = { recipient: req.user.id, readAt: null };
    if (req.body.senderId) filter.sender = req.body.senderId;
    await Message.updateMany(filter, { readAt: new Date() });
    res.json({ message: 'Messages marked as read.' });
  } catch (error) { next(error); }
});

router.post('/', allowRoles('tenant', 'owner'), async (req, res, next) => {
  try {
    const { recipientId, propertyId, body } = req.body;
    if (typeof body !== 'string' || !body.trim() || !recipientId) return res.status(400).json({ message: 'Choose a recipient and enter a message.' });
    const recipient = await User.findById(recipientId);
    if (!recipient || !recipient.active || recipient.role === req.user.role || recipient.role === 'admin') return res.status(404).json({ message: 'Recipient not found.' });
    let property = null;
    if (propertyId) {
      property = await Property.findById(propertyId);
      if (!property) return res.status(404).json({ message: 'Property not found.' });
      const ownerIsSender = req.user.role === 'owner' && property.owner.toString() === req.user.id;
      const tenantIsSender = req.user.role === 'tenant' && property.owner.toString() === recipient.id;
      if (!ownerIsSender && !tenantIsSender) return res.status(403).json({ message: 'You cannot message about this property.' });
      const enquiry = await Enquiry.exists({
        property: property.id,
        tenant: req.user.role === 'tenant' ? req.user.id : recipient.id,
        owner: req.user.role === 'owner' ? req.user.id : recipient.id
      });
      if (!enquiry) return res.status(403).json({ message: 'An enquiry is required before messaging about this property.' });
    } else {
      const enquiry = await Enquiry.exists({ $or: [
        { tenant: req.user.id, owner: recipient.id },
        { tenant: recipient.id, owner: req.user.id }
      ] });
      if (!enquiry) return res.status(403).json({ message: 'An enquiry is required before starting a conversation.' });
    }
    const message = await Message.create({ sender: req.user.id, recipient: recipient.id, property: property?.id || null, body });
    await Notification.create({ user: recipient.id, title: 'New message', body: `${req.user.name} sent you a message.`, link: `/${recipient.role}/messages` });
    res.status(201).json({ message: await message.populate(['sender', 'recipient', 'property']) });
  } catch (error) { next(error); }
});

export default router;
