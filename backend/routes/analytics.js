import { Router } from 'express';
import { User, Property, Enquiry, Favourite, PropertyView } from '../models/index.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function firstDayOfMonth(monthsAgo = 0) {
  const date = new Date();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() - monthsAgo);
  date.setUTCHours(0, 0, 0, 0);
  return date;
}

router.get('/dashboard', authenticate, async (req, res, next) => {
  try {
    let stats;
    if (req.user.role === 'admin') {
      const yearStart = firstDayOfMonth(11);
      const [users, owners, properties, pending, approved, rejected, registrations, listings] = await Promise.all([
        User.countDocuments(), User.countDocuments({ role: 'owner' }), Property.countDocuments(),
        Property.countDocuments({ verificationStatus: 'pending' }), Property.countDocuments({ verificationStatus: 'approved' }),
        Property.countDocuments({ verificationStatus: 'rejected' }),
        User.aggregate([{ $match: { createdAt: { $gte: yearStart } } }, { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 } } }]),
        Property.aggregate([{ $match: { createdAt: { $gte: yearStart } } }, { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 } } }])
      ]);
      const months = Array.from({ length: 12 }, (_, index) => {
        const date = firstDayOfMonth(11 - index);
        const year = date.getUTCFullYear(); const month = date.getUTCMonth() + 1;
        return { month: `${monthLabels[month - 1]} ${year}`, registrations: registrations.find((item) => item._id.year === year && item._id.month === month)?.count || 0, properties: listings.find((item) => item._id.year === year && item._id.month === month)?.count || 0 };
      });
      const [availability, enquiries] = await Promise.all([
        Property.aggregate([{ $group: { _id: '$available', count: { $sum: 1 } } }]),
        Enquiry.aggregate([{ $match: { createdAt: { $gte: firstDayOfMonth(5) } } }, { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 } } }])
      ]);
      const enquiryMonths = Array.from({ length: 6 }, (_, index) => {
        const date = firstDayOfMonth(5 - index);
        return { month: monthLabels[date.getUTCMonth()], enquiries: enquiries.find((item) => item._id.year === date.getUTCFullYear() && item._id.month === date.getUTCMonth() + 1)?.count || 0 };
      });
      stats = {
        cards: { users, owners, properties, pending, approved, rejected },
        monthly: months, enquiryMonths,
        availability: availability.map((item) => ({ name: item._id ? 'Available' : 'Rented', value: item.count })),
        verification: [{ name: 'Approved', value: approved }, { name: 'Pending', value: pending }, { name: 'Rejected', value: rejected }]
      };
    } else if (req.user.role === 'owner') {
      const yearStart = firstDayOfMonth(11);
      const [properties, enquiries, enquiryStatus] = await Promise.all([
        Property.find({ owner: req.user.id }).select('title verificationStatus available views createdAt rent deposit').sort({ createdAt: -1 }),
        Enquiry.find({ owner: req.user.id }).populate('tenant', 'name email').populate('property', 'title').sort({ createdAt: -1 }).limit(6),
        Enquiry.aggregate([{ $match: { owner: req.user._id } }, { $group: { _id: '$status', count: { $sum: 1 } } }])
      ]);
      const monthCounts = await Property.aggregate([{ $match: { owner: req.user._id, createdAt: { $gte: yearStart } } }, { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 } } }]);
      const monthly = Array.from({ length: 12 }, (_, index) => {
        const date = firstDayOfMonth(11 - index);
        return { month: monthLabels[date.getUTCMonth()], properties: monthCounts.find((item) => item._id.year === date.getUTCFullYear() && item._id.month === date.getUTCMonth() + 1)?.count || 0 };
      });
      stats = { cards: { total: properties.length, approved: properties.filter((p) => p.verificationStatus === 'approved').length, pending: properties.filter((p) => p.verificationStatus === 'pending').length, rejected: properties.filter((p) => p.verificationStatus === 'rejected').length, rented: properties.filter((p) => !p.available).length, enquiries: enquiryStatus.reduce((total, item) => total + item.count, 0) }, properties, enquiries, enquiryStatus: Object.fromEntries(enquiryStatus.map((item) => [item._id, item.count])), monthly };
    } else {
      const [favourites, enquiries, pending, viewed] = await Promise.all([
        Favourite.countDocuments({ tenant: req.user.id }),
        Enquiry.countDocuments({ tenant: req.user.id }), Enquiry.countDocuments({ tenant: req.user.id, status: 'pending' }),
        PropertyView.countDocuments({ tenant: req.user.id })
      ]);
      const recentViews = await PropertyView.find({ tenant: req.user.id }).sort({ lastViewedAt: -1 }).limit(4)
        .populate({ path: 'property', match: { verificationStatus: 'approved' }, populate: { path: 'owner', select: 'name' } });
      const recommended = await Property.find({ verificationStatus: 'approved', available: true }).sort({ createdAt: -1 }).limit(4).populate('owner', 'name');
      stats = { cards: { favourites, enquiries, pending, recentlyViewed: viewed }, recommended, recentlyViewed: recentViews.filter((view) => view.property).map((view) => view.property) };
    }
    res.json(stats);
  } catch (error) { next(error); }
});

export default router;
