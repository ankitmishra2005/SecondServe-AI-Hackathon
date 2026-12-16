import mongoose from 'mongoose';

const claimSchema = new mongoose.Schema({
  listingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true, index: true },
  claimerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  donorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  quantity: { type: Number, required: true, min: 1 },
  pickupCode: { type: String, required: true, unique: true, select: false },
  status: { type: String, enum: ['reserved', 'collected', 'cancelled'], default: 'reserved', index: true },
  collectedAt: { type: Date, default: null },
}, { timestamps: true });

claimSchema.index({ donorId: 1, status: 1, createdAt: -1 });
claimSchema.index({ claimerId: 1, createdAt: -1 });
export default mongoose.model('Claim', claimSchema);
