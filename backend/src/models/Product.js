import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    skuCode: { type: String, required: true, trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    quantity: { type: Number, default: 0, min: 0 },
    costPrice: { type: Number, default: 0, min: 0 },
    sellingPrice: { type: Number, default: 0, min: 0 },
    minStockLevel: { type: Number, default: 5, min: 0 },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

productSchema.index({ owner: 1, skuCode: 1 }, { unique: true });

productSchema.virtual('totalInventoryValue').get(function () {
  return this.quantity * this.costPrice;
});

productSchema.virtual('isLowStock').get(function () {
  return this.quantity <= this.minStockLevel;
});

productSchema.virtual('status').get(function () {
  return this.quantity <= this.minStockLevel ? 'LOW_STOCK' : 'IN_STOCK';
});

export default mongoose.model('Product', productSchema);
