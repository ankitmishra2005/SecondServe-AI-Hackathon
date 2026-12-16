import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Listing from '../models/Listing.js';
import Claim from '../models/Claim.js';

if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) throw new Error('Set MONGODB_URI and JWT_SECRET before running');
await mongoose.connect(process.env.MONGODB_URI);
let testUsers = [];
let listing;
try {
  testUsers = await User.create([
    { name: 'Concurrency donor', email: `test-d-${Date.now()}@test.local`, password: 'TestPass123!', role: 'donor' },
    { name: 'Concurrency claimer A', email: `test-a-${Date.now()}@test.local`, password: 'TestPass123!', role: 'claimer' },
    { name: 'Concurrency claimer B', email: `test-b-${Date.now()}@test.local`, password: 'TestPass123!', role: 'claimer' },
  ]);
  const [donor, claimerA, claimerB] = testUsers;
  listing = await Listing.create({
    donorId: donor._id, foodName: 'Concurrency test meal', description: 'Test listing',
    quantity: 10, availableQuantity: 10, foodType: 'vegan', location: 'Test kitchen',
    expiry: new Date(Date.now() + 3600000),
  });
  const reserve = async (claimerId) => {
    const ownSession = await mongoose.startSession();
    try {
      let success = false;
      await ownSession.withTransaction(async () => {
        const updated = await Listing.findOneAndUpdate(
          { _id: listing._id, availableQuantity: { $gte: 10 }, expiry: { $gt: new Date() } },
          { $inc: { availableQuantity: -10 } }, { new: true, session: ownSession },
        );
        if (!updated) return;
        await Claim.create([{ listingId: listing._id, claimerId, donorId: donor._id, quantity: 10, pickupCode: `${Math.floor(Math.random() * 1e6)}`.padStart(6, '0') }], { session: ownSession });
        success = true;
      });
      return success;
    } finally { await ownSession.endSession(); }
  };
  const results = await Promise.all([reserve(claimerA._id), reserve(claimerB._id)]);
  const finalListing = await Listing.findById(listing._id);
  const claimCount = await Claim.countDocuments({ listingId: listing._id });
  if (results.filter(Boolean).length !== 1 || finalListing.availableQuantity !== 0 || claimCount !== 1) {
    throw new Error(`Concurrency invariant failed: ${JSON.stringify({ results, remaining: finalListing.availableQuantity, claimCount })}`);
  }
  console.log('PASS: exactly one concurrent reservation succeeded; stock is zero and one claim exists.');
} finally {
  if (listing) await Claim.deleteMany({ listingId: listing._id });
  if (listing) await Listing.deleteOne({ _id: listing._id });
  if (testUsers.length) await User.deleteMany({ _id: { $in: testUsers.map((user) => user._id) } });
  await mongoose.disconnect();
}
