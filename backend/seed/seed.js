import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Listing from '../models/Listing.js';
import Claim from '../models/Claim.js';

if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI before running seed');
await mongoose.connect(process.env.MONGODB_URI);
try {
  const previousDonors = await User.find({ email: /@secondserve\.demo$/ }).select('_id');
  const donorIds = previousDonors.map((user) => user._id);
  const previousListings = await Listing.find({ donorId: { $in: donorIds } }).select('_id');
  const listingIds = previousListings.map((listing) => listing._id);
  await Claim.deleteMany({ $or: [{ donorId: { $in: donorIds } }, { listingId: { $in: listingIds } }] });
  await Listing.deleteMany({ donorId: { $in: donorIds } });
  await User.deleteMany({ email: /@secondserve\.demo$/ });
  const passwordHash = await bcrypt.hash('RescueFood123!', 12);
  const donors = await User.insertMany(Array.from({ length: 5 }, (_, i) => ({
    name: ['Aarav Mehta', 'Nisha Rao', 'Kabir Shah', 'Maya Joseph', 'Rohan Das'][i],
    email: `donor${i + 1}@secondserve.demo`, password: passwordHash,
    role: 'donor', organization: ['Greenfield College', 'The Daily Table', 'Campus Kitchen', 'Harvest Events', 'Olive & Oak'][i],
    location: ['Indiranagar', 'Koramangala', 'Whitefield', 'HSR Layout', 'Jubilee Hills'][i],
  })));
  const claimers = await User.insertMany(Array.from({ length: 5 }, (_, i) => ({
    name: ['Ananya Iyer', 'Community Pantry', 'Dev Patel', 'Hope Foundation', 'Sana Khan'][i],
    email: `claimer${i + 1}@secondserve.demo`, password: passwordHash,
    role: 'claimer', organization: ['Student volunteer', 'Community NGO', 'Student volunteer', 'Food bank', 'Volunteer'][i],
    location: ['Indiranagar', 'Koramangala', 'Whitefield', 'HSR Layout', 'Jubilee Hills'][i],
  })));
  const now = Date.now();
  const sample = [
    ['Paneer rice bowls', 24, 'vegetarian', 'prepared', 'Indiranagar · Greenfield College', 4, ['dairy'], 0],
    ['Garden falafel wraps', 18, 'vegan', 'prepared', 'Koramangala · The Daily Table', 3, ['sesame', 'gluten'], 0],
    ['Roasted vegetable focaccia', 12, 'vegan', 'bakery', 'Whitefield · Campus Kitchen', 5, ['gluten'], 0],
    ['Chicken biryani boxes', 20, 'non-vegetarian', 'prepared', 'HSR Layout · Harvest Events', 2, ['dairy'], 0],
    ['Seasonal fruit cups', 30, 'vegan', 'produce', 'Jubilee Hills · Olive & Oak', 6, [], 0],
    ['Spinach and corn sandwiches', 16, 'vegetarian', 'prepared', 'Indiranagar · Greenfield College', 2, ['dairy', 'gluten'], 0],
    ['Lemon herb pasta', 14, 'vegetarian', 'prepared', 'Koramangala · The Daily Table', 7, ['gluten', 'dairy'], 0],
    ['Mixed greens and quinoa', 10, 'vegan', 'prepared', 'Whitefield · Campus Kitchen', 5, ['sesame'], 0],
    ['Chocolate banana muffins', 22, 'vegetarian', 'bakery', 'HSR Layout · Harvest Events', 9, ['gluten', 'egg', 'dairy'], 0],
    ['Fresh sourdough loaves', 8, 'vegan', 'bakery', 'Jubilee Hills · Olive & Oak', 3, ['gluten'], 0],
    ['Egg salad brioche', 12, 'non-vegetarian', 'prepared', 'Indiranagar · Greenfield College', 8, ['egg', 'gluten'], 0],
    ['Lentil coconut curry', 25, 'vegan', 'prepared', 'Koramangala · The Daily Table', 12, [], 0],
    ['Cheese and spinach pastries', 15, 'vegetarian', 'bakery', 'Whitefield · Campus Kitchen', 4, ['dairy', 'gluten'], 0],
    ['Tomato soup cups', 20, 'vegan', 'prepared', 'HSR Layout · Harvest Events', -4, [], 0],
    ['Grilled salmon salad', 9, 'non-vegetarian', 'prepared', 'Jubilee Hills · Olive & Oak', -2, ['fish'], 0],
  ];
  const listings = await Listing.insertMany(sample.map(([foodName, quantity, foodType, category, location, hours, allergens], i) => ({
    donorId: donors[i % donors.length]._id, foodName, description: `${foodName} prepared fresh and available for community collection.`,
    quantity, availableQuantity: i < 2 ? Math.floor(quantity / 2) : quantity,
    foodType, category, location, expiry: new Date(now + hours * 3600000), allergens,
    status: hours < 0 ? 'expired' : i < 2 ? 'available' : 'available',
  })));
  await Claim.create([
    { listingId: listings[0]._id, claimerId: claimers[0]._id, donorId: donors[0]._id, quantity: Math.floor(sample[0][1] / 2), pickupCode: '490281', status: 'reserved' },
    { listingId: listings[1]._id, claimerId: claimers[1]._id, donorId: donors[1]._id, quantity: Math.floor(sample[1][1] / 2), pickupCode: '730154', status: 'collected', collectedAt: new Date(now - 3600000) },
  ]);
  console.log('Seed complete: 5 donors, 5 claimers, 15 listings, 2 sample claims.');
} finally {
  await mongoose.disconnect();
}
