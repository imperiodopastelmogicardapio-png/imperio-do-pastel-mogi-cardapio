import { Router } from 'express';
import { getDB, saveDB } from '../db';
import { Customer, Coupon, LoyaltyProgram } from '../../src/types';

const router = Router();

// CRM Customers
router.get('/customers', (req, res) => {
  const db = getDB();
  const storeId = req.query.storeId as string || 'store-matriz-01';
  res.json(db.customers.filter((c) => c.storeId === storeId));
});

router.post('/customers', (req, res) => {
  const { name, phone, email, addresses, tags, storeId } = req.body;
  if (!name || !phone) {
    res.status(400).json({ error: 'Nome e telefone são obrigatórios.' });
    return;
  }

  const db = getDB();
  const newCust: Customer = {
    id: `cust-${Date.now()}`,
    storeId: storeId || 'store-matriz-01',
    name,
    phone,
    email,
    addresses: addresses || [],
    totalOrders: 0,
    totalSpent: 0,
    avgTicket: 0,
    cashbackBalance: 0,
    preferredChannel: 'PDV',
    tags: tags || ['Novo'],
    createdAt: new Date().toISOString(),
  };

  db.customers.push(newCust);
  saveDB(db);

  res.status(201).json(newCust);
});

// Loyalty program
router.get('/loyalty', (req, res) => {
  const db = getDB();
  const storeId = req.query.storeId as string || 'store-matriz-01';
  const prog = db.loyaltyPrograms.find((l) => l.storeId === storeId) || db.loyaltyPrograms[0];
  res.json(prog);
});

router.put('/loyalty', (req, res) => {
  const db = getDB();
  const storeId = req.body.storeId || 'store-matriz-01';
  const index = db.loyaltyPrograms.findIndex((l) => l.storeId === storeId);

  if (index !== -1) {
    db.loyaltyPrograms[index] = { ...db.loyaltyPrograms[index], ...req.body };
  } else {
    db.loyaltyPrograms.push({ id: `loy-${Date.now()}`, storeId, active: true, cashbackPercent: 5, minSpendToRedeem: 10, validityDays: 90, ...req.body });
  }

  saveDB(db);
  res.json(db.loyaltyPrograms.find((l) => l.storeId === storeId));
});

// Coupons
router.get('/coupons', (req, res) => {
  const db = getDB();
  const storeId = req.query.storeId as string || 'store-matriz-01';
  res.json(db.coupons.filter((c) => c.storeId === storeId));
});

router.post('/coupons', (req, res) => {
  const { code, name, type, value, minOrderValue, usageLimit, validUntil, channels, storeId } = req.body;
  if (!code || value === undefined) {
    res.status(400).json({ error: 'Código e valor do cupom são obrigatórios.' });
    return;
  }

  const db = getDB();
  const newCoupon: Coupon = {
    id: `coup-${Date.now()}`,
    storeId: storeId || 'store-matriz-01',
    code: code.toUpperCase(),
    name: name || code,
    type: type || 'PERCENTAGE',
    value: Number(value),
    minOrderValue: Number(minOrderValue || 0),
    usageLimit: Number(usageLimit || 100),
    usedCount: 0,
    validUntil: validUntil || '2026-12-31',
    channels: channels || ['Delivery', 'Cardápio Digital'],
    active: true,
  };

  db.coupons.push(newCoupon);
  saveDB(db);

  res.status(201).json(newCoupon);
});

// Validate coupon code
router.post('/coupons/validate', (req, res) => {
  const { code, orderTotal, storeId, channel } = req.body;
  const db = getDB();
  const coupon = db.coupons.find(
    (c) => c.code.toUpperCase() === String(code).toUpperCase() && c.storeId === (storeId || 'store-matriz-01') && c.active
  );

  if (!coupon) {
    res.status(404).json({ error: 'Cupom inválido ou expirado.' });
    return;
  }

  if (coupon.usedCount >= coupon.usageLimit) {
    res.status(400).json({ error: 'Limite de uso deste cupom atingido.' });
    return;
  }

  if (orderTotal < coupon.minOrderValue) {
    res.status(400).json({ error: `Valor mínimo do pedido para este cupom é R$ ${coupon.minOrderValue.toFixed(2)}.` });
    return;
  }

  let discountAmount = 0;
  if (coupon.type === 'PERCENTAGE') {
    discountAmount = (orderTotal * coupon.value) / 100;
  } else {
    discountAmount = coupon.value;
  }

  res.json({ coupon, discountAmount: Math.min(discountAmount, orderTotal) });
});

export default router;
