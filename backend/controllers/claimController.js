import { randomInt } from 'node:crypto';
import mongoose from 'mongoose';
import Listing from '../models/Listing.js';
import Claim from '../models/Claim.js';
import { AppError, asyncHandler, success } from '../utils/errors.js';

function pickupCode() {
  return `${String(randomInt(0, 1000000)).padStart(6, '0')}`;
}

export const reserve = asyncHandler(async (req, res) => {
  const { listingId, quantity } = req.body;
  if (!mongoose.isValidObjectId(listingId) || !Number.isInteger(quantity) || quantity < 1 || quantity > 10000) {
    throw new AppError('Provide a valid listing and a positive whole-number quantity');
  }
  const session = await mongoose.startSession();
  let claim;
  try {
    await session.withTransaction(async () => {
      const listing = await Listing.findOneAndUpdate(
        { _id: listingId, status: { $in: ['available', 'claimed'] }, expiry: { $gt: new Date() }, availableQuantity: { $gte: quantity } },
        { $inc: { availableQuantity: -quantity } },
        { new: true, session },
      );
      if (!listing) throw new AppError('This listing has expired or does not have enough portions available', 409);
      listing.status = listing.availableQuantity === 0 ? 'claimed' : 'available';
      await listing.save({ session });
      [claim] = await Claim.create([{
        listingId: listing.id, claimerId: req.user.id, donorId: listing.donorId,
        quantity, pickupCode: pickupCode(),
      }], { session });
    });
  } catch (error) {
    if (error.code === 20 && error.codeName === 'IllegalOperation') {
      throw new AppError('Reservations require MongoDB replica set transaction support. Configure MongoDB Atlas or a local replica set.', 503);
    }
    throw error;
  } finally {
    await session.endSession();
  }
  const populated = await Claim.findById(claim.id).select('+pickupCode').populate('listingId').populate('donorId', 'name organization');
  success(res, { claim: populated }, 201);
});

export const myClaims = asyncHandler(async (req, res) => {
  const claims = await Claim.find({ claimerId: req.user.id }).select('+pickupCode').sort({ createdAt: -1 }).populate('listingId').populate('donorId', 'name organization');
  success(res, { claims });
});

export const donorClaims = asyncHandler(async (req, res) => {
  const claims = await Claim.find({ donorId: req.user.id }).select('+pickupCode').sort({ createdAt: -1 }).populate('listingId').populate('claimerId', 'name organization');
  success(res, { claims });
});

export const verify = asyncHandler(async (req, res) => {
  const code = String(req.body.pickupCode || '').trim();
  if (!/^\d{6}$/.test(code)) throw new AppError('Enter the six-digit pickup code');
  const claim = await Claim.findOneAndUpdate(
    { pickupCode: code, donorId: req.user.id, status: 'reserved' },
    { $set: { status: 'collected', collectedAt: new Date() } },
    { new: true },
  ).populate('listingId').populate('claimerId', 'name organization');
  if (!claim) throw new AppError('Code is invalid, already used, or does not belong to one of your reservations', 404);
  success(res, { claim });
});
