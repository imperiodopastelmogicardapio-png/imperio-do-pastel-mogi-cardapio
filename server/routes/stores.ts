import { Router, Response } from 'express';
import { verifyToken, requirePermission, AuthRequest } from '../auth';
import { getDB, saveDB, recordAudit } from '../db';

const router = Router();

// Public / Authenticated list stores
router.get('/', (req, res) => {
  const db = getDB();
  res.json(db.stores);
});

// Get single store by id or slug
router.get('/:idOrSlug', (req, res) => {
  const db = getDB();
  const store = db.stores.find((s) => s.id === req.params.idOrSlug || s.slug === req.params.idOrSlug);
  if (!store) {
    res.status(404).json({ error: 'Loja não encontrada.' });
    return;
  }
  res.json(store);
});

// Update store settings (appearance, business hours, colors, delivery rules)
router.put('/:id', verifyToken, requirePermission('settings'), (req: AuthRequest, res: Response) => {
  const db = getDB();
  const index = db.stores.findIndex((s) => s.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Loja não encontrada.' });
    return;
  }

  db.stores[index] = {
    ...db.stores[index],
    ...req.body,
  };

  recordAudit(req.user!.storeId, req.user!.email, 'ATUALIZAR_CONFIGURACOES', 'CONFIGURACOES', `Atualizou as configurações da loja ${db.stores[index].name}`);
  saveDB(db);

  res.json(db.stores[index]);
});

export default router;
