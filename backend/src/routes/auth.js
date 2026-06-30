import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { auth, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

router.post('/register', async (req, res) => {
  try {
    const { email, password, fullName } = req.body;
    if (!email || !password || !fullName) {
      return res.status(400).json({ message: 'Barcha maydonlarni to\'ldiring' });
    }

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Bu email allaqachon ro\'yxatdan o\'tgan' });

    const user = await User.create({
      email,
      password,
      fullName,
      role: 'ADMIN',
    });

    const token = signToken(user);
    res.status(201).json({
      token,
      user: { id: user._id, email: user.email, fullName: user.fullName, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Email yoki parol noto\'g\'ri' });
    }

    const token = signToken(user);
    res.json({
      token,
      user: { id: user._id, email: user.email, fullName: user.fullName, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/me', auth, (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      email: req.user.email,
      fullName: req.user.fullName,
      role: req.user.role,
    },
  });
});

router.get('/staff', auth, requireAdmin, async (req, res) => {
  try {
    const staff = await User.find({ businessOwner: req.user._id, role: 'CASHIER' })
      .select('-password')
      .sort({ createdAt: -1 });
    res.json(staff.map((u) => ({
      id: u._id,
      email: u.email,
      fullName: u.fullName,
      role: u.role,
      createdAt: u.createdAt,
    })));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/staff', auth, requireAdmin, async (req, res) => {
  try {
    const { email, password, fullName } = req.body;
    if (!email || !password || !fullName) {
      return res.status(400).json({ message: 'Barcha maydonlarni to\'ldiring' });
    }

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Bu email allaqachon mavjud' });

    const user = await User.create({
      email,
      password,
      fullName,
      role: 'CASHIER',
      businessOwner: req.user._id,
    });

    res.status(201).json({
      id: user._id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/staff/:id', auth, requireAdmin, async (req, res) => {
  try {
    const result = await User.deleteOne({
      _id: req.params.id,
      businessOwner: req.user._id,
      role: 'CASHIER',
    });
    if (!result.deletedCount) return res.status(404).json({ message: 'Xodim topilmadi' });
    res.json({ message: 'O\'chirildi' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
