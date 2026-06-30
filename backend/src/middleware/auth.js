import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function auth(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Avtorizatsiya talab qilinadi' });
    }

    const token = header.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({ message: 'Foydalanuvchi topilmadi' });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: 'Yaroqsiz token' });
  }
}

export function requireAdmin(req, res, next) {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({ message: 'Faqat admin uchun ruxsat' });
  }
  next();
}

export function requireAdminOrCashier(req, res, next) {
  if (!['ADMIN', 'CASHIER'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Ruxsat yo\'q' });
  }
  next();
}

export function getBusinessOwnerId(user) {
  return user.role === 'CASHIER' && user.businessOwner ? user.businessOwner : user._id;
}
