import mongoose from 'mongoose';

const listingSchema = new mongoose.Schema({
  donorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  foodName: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, required: true, trim: true, maxlength: 1000 },
  quantity: { type: Number, required: true, min: 1, max: 10000 },
  availableQuantity: { type: Number, required: true, min: 0 },
  category: { type: String, enum: ['prepared', 'produce', 'bakery', 'dairy', 'packaged', 'other'], default: 'prepared' },
  foodType: { type: String, enum: ['vegetarian', 'non-vegetarian', 'vegan'], required: true, index: true },
  location: { type: String, required: true, trim: true, maxlength: 200 },
  expiry: { type: Date, required: true, index: true },
  allergens: [{ type: String, trim: true, lowercase: true, maxlength: 40 }],
  status: { type: String, enum: ['available', 'claimed', 'collected', 'expired', 'closed'], default: 'available', index: true },
}, { timestamps: true });

listingSchema.index({ status: 1, expiry: 1, foodType: 1, location: 1 });
export default mongoose.model('Listing', listingSchema);
