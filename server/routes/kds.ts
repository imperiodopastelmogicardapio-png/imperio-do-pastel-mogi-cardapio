import { Router } from 'express';
import { getDB, saveDB } from '../db';
import { broadcastEvent } from '../sse';
import { OrderStatus } from '../../src/types';

const router = Router();

// Get active KDS kitchen tickets
router.get('/', (req, res) => {
  const db = getDB();
  const storeId = req.query.storeId as string || 'store-matriz-01';

  // KDS displays orders that are Pending, Confirmed, or In Prep
  const tickets = db.orders.filter(
    (o) =>
      o.storeId === storeId &&
      (o.status === 'Aguardando' || o.status === 'Confirmado' || o.status === 'Em preparo' || o.status === 'Pronto')
  );

  tickets.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  res.json(tickets);
});

// KDS quick status update
router.patch('/:id/status', (req, res) => {
  const { status } = req.body;
  const db = getDB();
  const orderIndex = db.orders.findIndex((o) => o.id === req.params.id);
  if (orderIndex === -1) {
    res.status(404).json({ error: 'Pedido não encontrado.' });
    return;
  }

  db.orders[orderIndex].status = status as OrderStatus;
  db.orders[orderIndex].updatedAt = new Date().toISOString();

  saveDB(db);
  broadcastEvent('ORDER_UPDATED', db.orders[orderIndex]);

  res.json(db.orders[orderIndex]);
});

export default router;
