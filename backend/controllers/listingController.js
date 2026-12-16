import Listing from '../models/Listing.js';
import { parseFoodDescription } from '../services/geminiService.js';
import { AppError, asyncHandler, success } from '../utils/errors.js';

export const parse = asyncHandler(async (req, res) => {
  const text = req.body.text?.trim();
  if (!text || text.length > 2000) throw new AppError('Description is required and must be under 2,000 characters');
  success(res, await parseFoodDescription(text));
});

export const create = asyncHandler(async (req, res) => {
  const { foodName, description, quantity, category, foodType, location, expiry, allergens = [] } = req.body;
  const expiryDate = new Date(expiry);
  if (!foodName?.trim() || !description?.trim() || !Number.isInteger(quantity) || quantity < 1 || quantity > 10000 ||
      !['vegetarian', 'non-vegetarian', 'vegan'].includes(foodType) || !location?.trim() || Number.isNaN(expiryDate.getTime()) || expiryDate <= new Date()) {
    throw new AppError('Complete all required fields. Quantity must be positive and expiry must be in the future.');
  }
  const listing = await Listing.create({
    donorId: req.user.id, foodName, description, quantity, availableQuantity: quantity,
    category, foodType, location, expiry: expiryDate, allergens,
  });
  success(res, { listing }, 201);
});

export const feed = asyncHandler(async (req, res) => {
  const query = { status: { $in: ['available', 'claimed'] }, availableQuantity: { $gt: 0 }, expiry: { $gt: new Date() } };
  if (['vegetarian', 'non-vegetarian', 'vegan'].includes(req.query.foodType)) query.foodType = req.query.foodType;
  if (req.query.location) query.location = { $regex: req.query.location.slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (req.query.allergen) query.allergens = { $nin: [req.query.allergen.toLowerCase().slice(0, 40)] };
  const sort = req.query.sort === 'newest' ? { createdAt: -1 } : { expiry: 1 };
  const listings = await Listing.find(query).sort(sort).limit(100).populate('donorId', 'name organization location');
  success(res, { listings });
});

export const getOne = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id).populate('donorId', 'name organization location');
  if (!listing) throw new AppError('Listing not found', 404);
  success(res, { listing });
});

export const mine = asyncHandler(async (req, res) => {
  const listings = await Listing.find({ donorId: req.user.id }).sort({ createdAt: -1 }).limit(100);
  success(res, { listings });
});

export const update = asyncHandler(async (req, res) => {
  const listing = await Listing.findOne({ _id: req.params.id, donorId: req.user.id });
  if (!listing) throw new AppError('Listing not found', 404);
  const allowed = ['foodName', 'description', 'quantity', 'category', 'foodType', 'location', 'expiry', 'allergens'];
  const updates = Object.fromEntries(allowed.filter((key) => req.body[key] !== undefined).map((key) => [key, req.body[key]]));
  if (updates.expiry && new Date(updates.expiry) <= new Date()) throw new AppError('Expiry must be in the future');
  if (updates.quantity !== undefined) {
    if (!Number.isInteger(updates.quantity) || updates.quantity < 1 || updates.quantity > 10000) throw new AppError('Quantity must be a positive whole number');
    updates.availableQuantity = updates.quantity;
  }
  const updated = await Listing.findOneAndUpdate(
    { _id: listing.id, donorId: req.user.id, availableQuantity: listing.quantity },
    { $set: updates },
    { new: true, runValidators: true },
  );
  if (!updated) throw new AppError('Listings with reservations cannot be edited', 409);
  success(res, { listing: updated });
});

export const remove = asyncHandler(async (req, res) => {
  const listing = await Listing.findOne({ _id: req.params.id, donorId: req.user.id });
  if (!listing) throw new AppError('Listing not found', 404);
  const closed = await Listing.findOneAndUpdate(
    { _id: listing.id, donorId: req.user.id, availableQuantity: listing.quantity },
    { $set: { status: 'closed', availableQuantity: 0 } },
    { new: true },
  );
  if (!closed) throw new AppError('Cannot close a listing once portions have been reserved', 409);
  success(res, { listing: closed });
});
