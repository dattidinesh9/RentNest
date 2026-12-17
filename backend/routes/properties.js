import { Router } from 'express';
import { Property, PropertyReport, Notification, PropertyView, Favourite, Enquiry, Message } from '../models/index.js';
import { authenticate, allowRoles } from '../middleware/auth.js';
import { propertyImages } from '../middleware/upload.js';

const router = Router();
const populateOwner = { path: 'owner', select: 'name email phone' };
const allowedFields = ['title', 'description', 'type', 'address', 'city', 'state', 'pincode', 'bedrooms', 'bathrooms', 'area', 'rent', 'deposit', 'available', 'amenities'];

function propertyInput(body) {
  const input = {};
  for (const key of allowedFields) if (body[key] !== undefined) input[key] = body[key];
  if (input.amenities && typeof input.amenities === 'string') input.amenities = input.amenities.split(',').map((item) => item.trim()).filter(Boolean);
  return input;
}

function addPriceRangeFilter(filter, query, minimumQuery, maximumQuery, field, label) {
  const rawMinimum = query[minimumQuery];
  const rawMaximum = query[maximumQuery];
  const hasMinimum = rawMinimum !== undefined && String(rawMinimum).trim() !== '';
  const hasMaximum = rawMaximum !== undefined && String(rawMaximum).trim() !== '';
  const minimum = hasMinimum ? Number(rawMinimum) : undefined;
  const maximum = hasMaximum ? Number(rawMaximum) : undefined;

  if ((hasMinimum && (!Number.isFinite(minimum) || minimum < 0)) ||
      (hasMaximum && (!Number.isFinite(maximum) || maximum < 0)) ||
      (hasMinimum && hasMaximum && minimum > maximum)) {
    return `${label} filters must be non-negative valid numbers, and minimum cannot exceed maximum.`;
  }

  if (hasMinimum || hasMaximum) {
    filter[field] = {};
    if (hasMinimum) filter[field].$gte = minimum;
    if (hasMaximum) filter[field].$lte = maximum;
  }
  return null;
}

router.get('/', authenticate, async (req, res, next) => {
  try {
    const { search = '', city, type, bedrooms, page = '1', limit = '12', sort = 'newest' } = req.query;
    const filter = { verificationStatus: 'approved', available: true };
    if (city) filter.city = new RegExp(String(city).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    if (type) filter.type = type;
    if (bedrooms) filter.bedrooms = { $gte: Number(bedrooms) };
    const rentFilterError = addPriceRangeFilter(filter, req.query, 'minRent', 'maxRent', 'rent', 'Rent');
    if (rentFilterError) return res.status(400).json({ message: rentFilterError });
    const depositFilterError = addPriceRangeFilter(filter, req.query, 'minDeposit', 'maxDeposit', 'deposit', 'Deposit');
    if (depositFilterError) return res.status(400).json({ message: depositFilterError });
    if (bedrooms && (!Number.isFinite(Number(bedrooms)) || Number(bedrooms) < 0)) return res.status(400).json({ message: 'Bedroom filter must be a non-negative number.' });
    if (search) filter.$or = ['title', 'city', 'address', 'description'].map((field) => ({ [field]: new RegExp(String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') }));
    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(limit) || 12));
    const sortBy = sort === 'rent-low' ? { rent: 1 } : sort === 'rent-high' ? { rent: -1 } : sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
    const [items, total] = await Promise.all([
      Property.find(filter).populate(populateOwner).sort(sortBy).skip((pageNumber - 1) * pageSize).limit(pageSize),
      Property.countDocuments(filter)
    ]);
    res.json({ items, pagination: { page: pageNumber, limit: pageSize, total, pages: Math.ceil(total / pageSize) } });
  } catch (error) { next(error); }
});

router.get('/mine', authenticate, allowRoles('owner'), async (req, res, next) => {
  try {
    const { search = '', city, type, status, page = '1', limit = '20', sort = 'newest' } = req.query;
    const filter = { owner: req.user.id };
    if (status && status !== 'all') filter.verificationStatus = status;
    if (city) filter.city = new RegExp(String(city).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    if (type) filter.type = type;
    if (search) filter.$or = ['title', 'city', 'address'].map((field) => ({ [field]: new RegExp(String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') }));
    const rentFilterError = addPriceRangeFilter(filter, req.query, 'minRent', 'maxRent', 'rent', 'Rent');
    if (rentFilterError) return res.status(400).json({ message: rentFilterError });
    const depositFilterError = addPriceRangeFilter(filter, req.query, 'minDeposit', 'maxDeposit', 'deposit', 'Deposit');
    if (depositFilterError) return res.status(400).json({ message: depositFilterError });
    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(limit) || 20));
    const sortBy = sort === 'rent-low' ? { rent: 1 } : sort === 'rent-high' ? { rent: -1 } : sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
    const [items, total] = await Promise.all([
      Property.find(filter).sort(sortBy).skip((pageNumber - 1) * pageSize).limit(pageSize),
      Property.countDocuments(filter)
    ]);
    res.json({ items, pagination: { page: pageNumber, limit: pageSize, total, pages: Math.ceil(total / pageSize) } });
  } catch (error) { next(error); }
});

router.get('/recently-viewed', authenticate, allowRoles('tenant'), async (req, res, next) => {
  try {
    const views = await PropertyView.find({ tenant: req.user.id }).sort({ lastViewedAt: -1 }).limit(50)
      .populate({ path: 'property', match: { verificationStatus: 'approved' }, populate: populateOwner });
    res.json({ items: views.filter((view) => view.property).map((view) => ({ ...view.property.toJSON(), lastViewedAt: view.lastViewedAt })) });
  } catch (error) { next(error); }
});

router.get('/manage', authenticate, allowRoles('admin'), async (req, res, next) => {
  try {
    const { status, search = '', city, type, page = '1', limit = '10', sort = 'newest' } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.verificationStatus = status;
    if (city) filter.city = new RegExp(String(city).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    if (type) filter.type = type;
    if (search) filter.$or = ['title', 'city', 'address'].map((field) => ({ [field]: new RegExp(String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') }));
    const rentFilterError = addPriceRangeFilter(filter, req.query, 'minRent', 'maxRent', 'rent', 'Rent');
    if (rentFilterError) return res.status(400).json({ message: rentFilterError });
    const depositFilterError = addPriceRangeFilter(filter, req.query, 'minDeposit', 'maxDeposit', 'deposit', 'Deposit');
    if (depositFilterError) return res.status(400).json({ message: depositFilterError });
    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(limit) || 10));
    const [items, total] = await Promise.all([
      Property.find(filter).populate(populateOwner).sort(sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 }).skip((pageNumber - 1) * pageSize).limit(pageSize),
      Property.countDocuments(filter)
    ]);
    res.json({ items, pagination: { page: pageNumber, limit: pageSize, total, pages: Math.ceil(total / pageSize) } });
  } catch (error) { next(error); }
});

router.post('/', authenticate, allowRoles('owner'), propertyImages, async (req, res, next) => {
  try {
    const images = (req.files || []).map((file) => `/uploads/${file.filename}`);
    const property = await Property.create({ ...propertyInput(req.body), owner: req.user.id, images });
    res.status(201).json({ property });
  } catch (error) { next(error); }
});

router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id).populate(populateOwner);
    if (!property) return res.status(404).json({ message: 'Property not found.' });
    const isOwner = req.user?.id === property.owner?._id?.toString();
    const isAdmin = req.user?.role === 'admin';
    if (property.verificationStatus !== 'approved' && !isOwner && !isAdmin) return res.status(404).json({ message: 'Property not found.' });
    if (property.verificationStatus === 'approved' && !isOwner && !isAdmin) {
      await Property.updateOne({ _id: property.id }, { $inc: { views: 1 } });
      if (req.user?.role === 'tenant') await PropertyView.updateOne(
        { tenant: req.user.id, property: property.id },
        { $set: { lastViewedAt: new Date() }, $setOnInsert: { tenant: req.user.id, property: property.id } },
        { upsert: true }
      );
    }
    res.json({ property });
  } catch (error) { next(error); }
});

router.patch('/:id', authenticate, propertyImages, async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: 'Property not found.' });
    if (req.user.role !== 'admin' && property.owner.toString() !== req.user.id) return res.status(403).json({ message: 'You cannot edit this property.' });
    if (req.user.role === 'admin') {
      const { verificationStatus, rejectionReason, available } = req.body;
      if (verificationStatus && !['pending', 'approved', 'rejected'].includes(verificationStatus)) return res.status(400).json({ message: 'Invalid verification status.' });
      if (verificationStatus) {
        property.verificationStatus = verificationStatus;
        property.rejectionReason = verificationStatus === 'rejected' ? String(rejectionReason || '').trim() : '';
        if (verificationStatus === 'rejected' && !property.rejectionReason) return res.status(400).json({ message: 'A reason is required when rejecting a listing.' });
      }
      if (available !== undefined) property.available = Boolean(available);
    } else {
      const input = propertyInput(req.body);
      Object.assign(property, input);
      if (req.files?.length) property.images.push(...req.files.map((file) => `/uploads/${file.filename}`));
      if (Object.keys(input).some((field) => field !== 'available') || req.files?.length) {
        property.verificationStatus = 'pending';
        property.rejectionReason = '';
      }
    }
    await property.save();
    if (req.user.role === 'admin' && req.body.verificationStatus) await Notification.create({
      user: property.owner,
      title: `Listing ${property.verificationStatus}`,
      body: property.rejectionReason || `Your listing “${property.title}” has been ${property.verificationStatus}.`,
      link: '/owner/properties'
    });
    res.json({ property });
  } catch (error) { next(error); }
});

router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: 'Property not found.' });
    if (req.user.role !== 'admin' && property.owner.toString() !== req.user.id) return res.status(403).json({ message: 'You cannot delete this property.' });
    await Promise.all([
      property.deleteOne(), PropertyReport.deleteMany({ property: property.id }),
      Favourite.deleteMany({ property: property.id }), Enquiry.deleteMany({ property: property.id }),
      PropertyView.deleteMany({ property: property.id }), Message.deleteMany({ property: property.id })
    ]);
    res.json({ message: 'Property removed.' });
  } catch (error) { next(error); }
});

router.post('/:id/report', authenticate, allowRoles('tenant'), async (req, res, next) => {
  try {
    const property = await Property.findOne({ _id: req.params.id, verificationStatus: 'approved' });
    if (!property) return res.status(404).json({ message: 'Property not found.' });
    if (typeof req.body.reason !== 'string' || !req.body.reason.trim()) return res.status(400).json({ message: 'Please include a report reason.' });
    const report = await PropertyReport.create({ property: property.id, reporter: req.user.id, reason: req.body.reason });
    res.status(201).json({ report });
  } catch (error) { next(error); }
});

export default router;
