import Listing from '../models/Listing.js';
import Claim from '../models/Claim.js';
import User from '../models/User.js';
import { asyncHandler, success } from '../utils/errors.js';

export const donor = asyncHandler(async (req, res) => {
  const [totalListings, listings, reserved, rescued, collected] = await Promise.all([
    Listing.countDocuments({ donorId: req.user.id }),
    Listing.find({ donorId: req.user.id }).sort({ createdAt: -1 }).limit(5),
    Claim.aggregate([{ $match: { donorId: req.user._id, status: 'reserved' } }, { $group: { _id: null, portions: { $sum: '$quantity' } } }]),
    Claim.aggregate([{ $match: { donorId: req.user._id, status: 'collected' } }, { $group: { _id: null, portions: { $sum: '$quantity' } } }]),
    Claim.countDocuments({ donorId: req.user.id, status: 'collected' }),
  ]);
  success(res, { totalListings, portionsReserved: reserved[0]?.portions || 0, mealsRescued: rescued[0]?.portions || 0, successfulPickups: collected, recentListings: listings });
});

export const claimer = asyncHandler(async (req, res) => {
  const [claims, reserved, collected] = await Promise.all([
    Claim.find({ claimerId: req.user.id }).sort({ createdAt: -1 }).limit(10).populate('listingId').populate('donorId', 'name organization'),
    Claim.aggregate([{ $match: { claimerId: req.user._id } }, { $group: { _id: null, portions: { $sum: '$quantity' } } }]),
    Claim.countDocuments({ claimerId: req.user.id, status: 'collected' }),
  ]);
  success(res, { claims, portionsClaimed: reserved[0]?.portions || 0, successfulPickups: collected });
});

export const impact = asyncHandler(async (_req, res) => {
  const [meals, pickups, activeListings, totalDonors, donorStats, activity] = await Promise.all([
    Claim.aggregate([{ $match: { status: 'collected' } }, { $group: { _id: null, count: { $sum: '$quantity' } } }]),
    Claim.countDocuments({ status: 'collected' }),
    Listing.countDocuments({ status: { $in: ['available', 'claimed'] }, availableQuantity: { $gt: 0 }, expiry: { $gt: new Date() } }),
    User.countDocuments({ role: 'donor' }),
    Claim.aggregate([
      { $match: { status: 'collected' } }, { $group: { _id: '$donorId', meals: { $sum: '$quantity' } } },
      { $sort: { meals: -1 } }, { $limit: 5 }, { $lookup: { from: User.collection.name, localField: '_id', foreignField: '_id', as: 'donor' } },
      { $unwind: '$donor' }, { $project: { meals: 1, name: '$donor.name', organization: '$donor.organization' } },
    ]),
    Claim.aggregate([
      { $match: { status: 'collected', collectedAt: { $gte: new Date(Date.now() - 6 * 86400000) } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$collectedAt' } }, meals: { $sum: '$quantity' } } },
      { $sort: { _id: 1 } },
    ]),
  ]);
  success(res, { mealsRescued: meals[0]?.count || 0, successfulPickups: pickups, activeListings, totalDonors, topDonors: donorStats, activity });
});
