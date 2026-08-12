import { Router } from 'express';
import { getDB, saveDB, recordAudit } from '../db';
import { FinancialEntry, PaymentConfig } from '../../src/types';

const router = Router();

// Financial Entries (Income/Expenses)
router.get('/entries', (req, res) => {
  const db = getDB();
  const storeId = req.query.storeId as string || 'store-matriz-01';
  res.json(db.financialEntries.filter((e) => e.storeId === storeId));
});

router.post('/entries', (req, res) => {
  const { type, category, description, amount, paymentMethod, status, dueDate, supplierName, storeId } = req.body;
  if (!type || !description || amount === undefined) {
    res.status(400).json({ error: 'Tipo, descrição e valor são obrigatórios.' });
    return;
  }

  const db = getDB();
  const newEntry: FinancialEntry = {
    id: `fin-${Date.now()}`,
    storeId: storeId || 'store-matriz-01',
    type,
    category: category || 'Outros',
    description,
    amount: Number(amount),
    paymentMethod: paymentMethod || 'OUTROS',
    status: status || 'PAGO',
    dueDate: dueDate || new Date().toISOString().split('T')[0],
    paymentDate: status === 'PAGO' ? new Date().toISOString() : undefined,
    supplierName,
    createdAt: new Date().toISOString(),
  };

  db.financialEntries.unshift(newEntry);
  recordAudit(newEntry.storeId, 'OPERADOR', 'LANCAMENTO_FINANCEIRO', 'FINANCEIRO', `${type}: ${description} - R$ ${amount}`);
  saveDB(db);

  res.status(201).json(newEntry);
});

// Payment Configs (Fee rates)
router.get('/payment-configs', (req, res) => {
  const db = getDB();
  res.json(db.paymentConfigs);
});

router.put('/payment-configs', (req, res) => {
  const { configs } = req.body;
  if (!Array.isArray(configs)) {
    res.status(400).json({ error: 'Configs deve ser um array.' });
    return;
  }

  const db = getDB();
  db.paymentConfigs = configs;
  saveDB(db);

  res.json(db.paymentConfigs);
});

// DRE / Summary calculation
router.get('/summary', (req, res) => {
  const db = getDB();
  const storeId = req.query.storeId as string || 'store-matriz-01';

  const orders = db.orders.filter((o) => o.storeId === storeId && o.status === 'Entregue');
  const expenses = db.financialEntries.filter((e) => e.storeId === storeId && e.type === 'DESPESA' && e.status === 'PAGO');

  const grossSales = orders.reduce((sum, o) => sum + o.total, 0);
  const totalDiscounts = orders.reduce((sum, o) => sum + o.discount, 0);

  // Calculate estimated gateway payment fees based on payment config
  let estimatedFees = 0;
  orders.forEach((o) => {
    o.payments.forEach((p) => {
      const cfg = db.paymentConfigs.find((c) => c.method === p.method);
      if (cfg) {
        const fee = (p.amount * cfg.feePercent) / 100 + cfg.feeFixed;
        estimatedFees += fee;
      }
    });
  });

  const netSales = grossSales - estimatedFees - totalDiscounts;
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const estimatedProfit = netSales - totalExpenses;

  res.json({
    grossSales,
    totalDiscounts,
    estimatedFees,
    netSales,
    totalExpenses,
    estimatedProfit,
    completedOrdersCount: orders.length,
    avgTicket: orders.length ? grossSales / orders.length : 0,
  });
});

export default router;
