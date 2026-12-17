import { Router } from 'express';
import { Favourite, Property } from '../models/index.js';
import { authenticate, allowRoles } from '../middleware/auth.js';

const router = Router();
router.use(authenticate, allowRoles('tenant'));

router.get('/', async (req, res, next) => {
  try {
    const items = await Favourite.find({ tenant: req.user.id }).populate({
      path: 'property',
      match: { verificationStatus: 'approved' },
      populate: { path: 'owner', select: 'name phone email' }
    }).sort({ createdAt: -1 });
    res.json({ items: items.filter((item) => item.property) });
  } catch (error) { next(error); }
});

router.post('/:propertyId', async (req, res, next) => {
  try {
    const property = await Property.findOne({ _id: req.params.propertyId, verificationStatus: 'approved' });
    if (!property) return res.status(404).json({ message: 'Property not found.' });
    await Favourite.updateOne({ tenant: req.user.id, property: property.id }, { $setOnInsert: { tenant: req.user.id, property: property.id } }, { upsert: true });
    res.status(201).json({ message: 'Property saved to your favourites.' });
  } catch (error) { next(error); }
});

router.delete('/:propertyId', async (req, res, next) => {
  try {
    await Favourite.deleteOne({ tenant: req.user.id, property: req.params.propertyId });
    res.json({ message: 'Property removed from favourites.' });
  } catch (error) { next(error); }
});
export default router;
