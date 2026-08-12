import { Router, Response } from 'express';
import { verifyToken, AuthRequest } from '../auth';
import { getDB, saveDB, recordAudit } from '../db';
import { broadcastEvent } from '../sse';

const router = Router();

// Get tables list
router.get('/', (req, res) => {
  const db = getDB();
  const storeId = req.query.storeId as string || 'store-matriz-01';
  const tables = db.tables.filter((t) => t.storeId === storeId);
  res.json(tables);
});

// Update table status / open table
router.put('/:id', (req, res) => {
  const db = getDB();
  const index = db.tables.findIndex((t) => t.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Mesa não encontrada.' });
    return;
  }

  db.tables[index] = {
    ...db.tables[index],
    ...req.body,
  };

  saveDB(db);
  broadcastEvent('TABLE_UPDATED', db.tables[index]);
  res.json(db.tables[index]);
});

// Transfer table
router.post('/:id/transfer', (req, res) => {
  const { targetTableNumber } = req.body;
  const db = getDB();
  const sourceTable = db.tables.find((t) => t.id === req.params.id);
  if (!sourceTable) {
    res.status(404).json({ error: 'Mesa de origem não encontrada.' });
    return;
  }

  const targetTable = db.tables.find((t) => t.number === targetTableNumber && t.storeId === sourceTable.storeId);
  if (!targetTable) {
    res.status(404).json({ error: 'Mesa de destino não encontrada.' });
    return;
  }

  targetTable.status = 'OCUPADA';
  targetTable.customerName = sourceTable.customerName;
  targetTable.currentOrderId = sourceTable.currentOrderId;
  targetTable.totalAmount = sourceTable.totalAmount;
  targetTable.waiterName = sourceTable.waiterName;
  targetTable.openedAt = sourceTable.openedAt;

  sourceTable.status = 'LIVRE';
  sourceTable.customerName = undefined;
  sourceTable.currentOrderId = undefined;
  sourceTable.totalAmount = 0;
  sourceTable.openedAt = undefined;

  saveDB(db);
  broadcastEvent('TABLE_UPDATED', sourceTable);
  broadcastEvent('TABLE_UPDATED', targetTable);

  res.json({ message: `Mesa ${sourceTable.number} transferida com sucesso para Mesa ${targetTable.number}.` });
});

// Close table with payment
router.post('/:id/close', (req, res) => {
  const { payments } = req.body;
  const db = getDB();
  const tableIndex = db.tables.findIndex((t) => t.id === req.params.id);
  if (tableIndex === -1) {
    res.status(404).json({ error: 'Mesa não encontrada.' });
    return;
  }

  const table = db.tables[tableIndex];

  // Close order associated if exists
  if (table.currentOrderId) {
    const orderIndex = db.orders.findIndex((o) => o.id === table.currentOrderId);
    if (orderIndex !== -1) {
      db.orders[orderIndex].status = 'Entregue';
      db.orders[orderIndex].payments = payments || [];
    }
  }

  table.status = 'LIVRE';
  table.customerName = undefined;
  table.currentOrderId = undefined;
  table.totalAmount = 0;
  table.openedAt = undefined;

  saveDB(db);
  broadcastEvent('TABLE_UPDATED', table);

  res.json({ message: 'Mesa fechada e conta quitada com sucesso.' });
});

// Comandas routes
router.get('/commands', (req, res) => {
  const db = getDB();
  const storeId = req.query.storeId as string || 'store-matriz-01';
  res.json(db.commands.filter((c) => c.storeId === storeId));
});

router.post('/commands', (req, res) => {
  const { number, customerName, tableNumber, storeId } = req.body;
  const db = getDB();
  const newCmd = {
    id: `cmd-${Date.now()}`,
    storeId: storeId || 'store-matriz-01',
    number: number || String(db.commands.length + 101),
    customerName: customerName || 'Cliente Comanda',
    tableNumber,
    status: 'ABERTA' as const,
    totalAmount: 0,
    openedAt: new Date().toISOString(),
  };

  db.commands.push(newCmd);
  saveDB(db);
  res.status(201).json(newCmd);
});

export default router;
