import express from 'express';
import Transaction from '../models/Transaction.js';
import { auth, getBusinessOwnerId } from '../middleware/auth.js';
import { createTransaction } from '../services/transactionService.js';

const router = express.Router();

router.use(auth);

router.get('/', async (req, res) => {
  try {
    const ownerId = getBusinessOwnerId(req.user);
    const filter = { owner: ownerId };
    if (req.query.type) filter.type = req.query.type;

    const transactions = await Transaction.find(filter)
      .populate('product', 'name skuCode sellingPrice')
      .sort({ createdAt: -1 })
      .limit(100);

    res.json(transactions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { productId, type, quantity, paymentStatus, customerId } = req.body;
    const result = await createTransaction(
      getBusinessOwnerId(req.user),
      { productId, type, quantity, paymentStatus, customerId },
      req.user.role
    );
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default router;
