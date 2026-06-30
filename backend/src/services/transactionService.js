import Product from '../models/Product.js';
import Transaction from '../models/Transaction.js';
import Finance from '../models/Finance.js';
import Customer from '../models/Customer.js';

export function sanitizeProduct(product, role) {
  const obj = product.toJSON ? product.toJSON() : { ...product };
  if (role === 'CASHIER') {
    delete obj.costPrice;
    delete obj.totalInventoryValue;
  }
  return obj;
}

export async function createTransaction(ownerId, data, userRole) {
  const { productId, type, quantity, paymentStatus = 'PAID', customerId } = data;

  if (userRole === 'CASHIER' && type !== 'CHIQIM') {
    throw new Error('Sotuvchi faqat chiqim (sotuv) qila oladi');
  }

  const product = await Product.findOne({ _id: productId, owner: ownerId });
  if (!product) throw new Error('Mahsulot topilmadi');

  if (type === 'CHIQIM' && product.quantity < quantity) {
    throw new Error('Omborda yetarli mahsulot yo\'q');
  }

  const pricePerItem = type === 'KIRIM' ? product.costPrice : product.sellingPrice;

  const transaction = await Transaction.create({
    product: product._id,
    owner: ownerId,
    type,
    quantity,
    pricePerItem,
  });

  if (type === 'KIRIM') {
    product.quantity += quantity;
  } else {
    product.quantity -= quantity;

    const revenue = quantity * product.sellingPrice;
    const netProfit = (product.sellingPrice - product.costPrice) * quantity;

    let customer = null;
    if (paymentStatus === 'DEBT') {
      if (!customerId) throw new Error('Nasiya uchun mijoz tanlang');
      customer = await Customer.findOne({ _id: customerId, owner: ownerId });
      if (!customer) throw new Error('Mijoz topilmadi');
      customer.totalDebt += revenue;
      await customer.save();
    }

    await Finance.create({
      transaction: transaction._id,
      owner: ownerId,
      revenue,
      netProfit,
      paymentStatus,
      customer: customer?._id || null,
    });
  }

  await product.save();

  return { transaction, product };
}

export async function payCustomerDebt(ownerId, customerId, amount) {
  const customer = await Customer.findOne({ _id: customerId, owner: ownerId });
  if (!customer) throw new Error('Mijoz topilmadi');
  if (amount <= 0) throw new Error('Summa musbat bo\'lishi kerak');
  if (amount > customer.totalDebt) throw new Error('To\'lov qarzdan ko\'p bo\'lmasligi kerak');

  customer.totalDebt -= amount;
  await customer.save();

  await Finance.create({
    owner: ownerId,
    revenue: amount,
    netProfit: amount,
    paymentStatus: 'PAID',
    customer: customer._id,
  });

  return customer;
}
