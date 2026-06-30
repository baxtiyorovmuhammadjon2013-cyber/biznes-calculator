import mongoose from 'mongoose';

const financeSchema = new mongoose.Schema(
  {
    transaction: { type: mongoose.Schema.Types.ObjectId, ref: 'Transaction', default: null },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    revenue: { type: Number, default: 0 },
    netProfit: { type: Number, default: 0 },
    paymentStatus: { type: String, enum: ['PAID', 'DEBT'], default: 'PAID' },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', default: null },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model('Finance', financeSchema);
