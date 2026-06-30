import express from 'express';
import Customer from '../models/Customer.js';
import { auth, requireAdmin, getBusinessOwnerId } from '../middleware/auth.js';
import { payCustomerDebt } from '../services/transactionService.js';

const router = express.Router();

router.use(auth);

router.get('/', async (req, res) => {
  try {
    const ownerId = getBusinessOwnerId(req.user);
    const customers = await Customer.find({ owner: ownerId }).sort({ name: 1 });
    res.json(customers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', requireAdmin, async (req, res) => {
  try {
    const customer = await Customer.create({
      name: req.body.name,
      phone: req.body.phone,
      owner: getBusinessOwnerId(req.user),
    });
    res.status(201).json(customer);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/:id/pay-debt', requireAdmin, async (req, res) => {
  try {
    const customer = await payCustomerDebt(getBusinessOwnerId(req.user), req.params.id, req.body.amount);
    res.json(customer);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default router;
