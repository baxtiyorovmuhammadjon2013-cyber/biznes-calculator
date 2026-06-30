import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['KIRIM', 'CHIQIM'], required: true },
    quantity: { type: Number, required: true, min: 1 },
    pricePerItem: { type: Number, required: true, min: 0 },
    createdAt: { type: Date, default: Date.now },
  },
  { toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

transactionSchema.virtual('totalAmount').get(function () {
  return this.quantity * this.pricePerItem;
});

export default mongoose.model('Transaction', transactionSchema);
