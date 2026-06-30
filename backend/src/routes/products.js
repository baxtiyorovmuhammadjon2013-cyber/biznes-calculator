import express from 'express';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { auth, requireAdmin, getBusinessOwnerId } from '../middleware/auth.js';
import { sanitizeProduct } from '../services/transactionService.js';

const router = express.Router();

router.use(auth);

router.get('/', async (req, res) => {
  try {
    const ownerId = getBusinessOwnerId(req.user);
    const products = await Product.find({ owner: ownerId })
      .populate('category', 'name')
      .sort({ createdAt: -1 });
    res.json(products.map((p) => sanitizeProduct(p, req.user.role)));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/low-stock', async (req, res) => {
  try {
    const ownerId = getBusinessOwnerId(req.user);
    const products = await Product.find({ owner: ownerId });
    const lowStock = products
      .filter((p) => p.isLowStock)
      .map((p) => sanitizeProduct(p, req.user.role));
    res.json(lowStock);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/barcode/:skuCode', async (req, res) => {
  try {
    const product = await Product.findOne({
      owner: getBusinessOwnerId(req.user),
      skuCode: req.params.skuCode,
    }).populate('category', 'name');

    if (!product) return res.status(404).json({ message: 'Mahsulot topilmadi' });
    res.json(sanitizeProduct(product, req.user.role));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', requireAdmin, async (req, res) => {
  try {
    const { name, skuCode, categoryId, quantity, costPrice, sellingPrice, minStockLevel } = req.body;

    const product = await Product.create({
      name,
      skuCode,
      category: categoryId || null,
      owner: getBusinessOwnerId(req.user),
      quantity: quantity || 0,
      costPrice: costPrice || 0,
      sellingPrice: sellingPrice || 0,
      minStockLevel: minStockLevel ?? 5,
    });

    res.status(201).json(sanitizeProduct(product, req.user.role));
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Bu shtrix-kod allaqachon mavjud' });
    }
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const ownerId = getBusinessOwnerId(req.user);
    const product = await Product.findOne({ _id: req.params.id, owner: ownerId });
    if (!product) return res.status(404).json({ message: 'Mahsulot topilmadi' });

    const fields = ['name', 'skuCode', 'quantity', 'costPrice', 'sellingPrice', 'minStockLevel'];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) product[f] = req.body[f];
    });
    if (req.body.categoryId !== undefined) product.category = req.body.categoryId || null;

    await product.save();
    res.json(sanitizeProduct(product, req.user.role));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const ownerId = getBusinessOwnerId(req.user);
    const result = await Product.deleteOne({ _id: req.params.id, owner: ownerId });
    if (!result.deletedCount) return res.status(404).json({ message: 'Mahsulot topilmadi' });
    res.json({ message: 'O\'chirildi' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/categories/list', async (req, res) => {
  try {
    const ownerId = getBusinessOwnerId(req.user);
    const categories = await Category.find({ owner: ownerId }).sort({ name: 1 });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/categories', requireAdmin, async (req, res) => {
  try {
    const category = await Category.create({ name: req.body.name, owner: getBusinessOwnerId(req.user) });
    res.status(201).json(category);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
