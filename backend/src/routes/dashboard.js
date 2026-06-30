import express from 'express';
import Product from '../models/Product.js';
import Finance from '../models/Finance.js';
import Transaction from '../models/Transaction.js';
import { auth, getBusinessOwnerId } from '../middleware/auth.js';

const router = express.Router();

router.use(auth);

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

router.get('/stats', async (req, res) => {
  try {
    const ownerId = getBusinessOwnerId(req.user);
    const isAdmin = req.user.role === 'ADMIN';
    const today = startOfToday();

    const products = await Product.find({ owner: ownerId });
    const totalInventoryValue = isAdmin
      ? products.reduce((sum, p) => sum + p.quantity * p.costPrice, 0)
      : null;

    const todayFinances = await Finance.find({
      owner: ownerId,
      createdAt: { $gte: today },
      paymentStatus: 'PAID',
    });

    const todayRevenue = todayFinances.reduce((sum, f) => sum + f.revenue, 0);
    const todayNetProfit = isAdmin
      ? todayFinances.reduce((sum, f) => sum + f.netProfit, 0)
      : null;

    const lowStockProducts = products
      .filter((p) => p.isLowStock)
      .map((p) => ({
        id: p._id,
        name: p.name,
        skuCode: p.skuCode,
        quantity: p.quantity,
        minStockLevel: p.minStockLevel,
      }));

    res.json({
      totalInventoryValue,
      todayRevenue,
      todayNetProfit,
      lowStockProducts,
      totalProducts: products.length,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/analytics', async (req, res) => {
  try {
    const ownerId = getBusinessOwnerId(req.user);
    const months = parseInt(req.query.months || '6', 10);
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth() - months + 1, 1);

    const transactions = await Transaction.find({
      owner: ownerId,
      createdAt: { $gte: startDate },
    });

    const monthly = {};
    for (let i = 0; i < months; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - months + 1 + i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthly[key] = { month: key, kirim: 0, chiqim: 0 };
    }

    transactions.forEach((t) => {
      const d = new Date(t.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (monthly[key]) {
        if (t.type === 'KIRIM') monthly[key].kirim += t.quantity;
        else monthly[key].chiqim += t.quantity;
      }
    });

    res.json(Object.values(monthly));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
