import { Router } from 'express';
import { getDB } from '../db';

const router = Router();

router.get('/', (req, res) => {
  const db = getDB();
  const storeId = req.query.storeId as string || 'store-matriz-01';
  const logs = db.auditLogs.filter((l) => l.storeId === storeId);
  res.json(logs);
});

export default router;
