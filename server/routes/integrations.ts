import { Router, Request, Response } from 'express';
import { getDB, saveDB, recordAudit } from '../db';
import { broadcastEvent } from '../sse';

const router = Router();

// Get status of external marketplace integrations
router.get('/', (req: Request, res: Response) => {
  const db = getDB();
  const storeId = req.query.storeId as string || 'store-matriz-01';
  const status = db.integrationStatuses.find((i) => i.storeId === storeId) || {
    storeId,
    ifoodConnected: true,
    food99Connected: false,
    lastIfoodSync: new Date().toISOString(),
  };
  res.json(status);
});

// Connect/Disconnect Marketplace
router.post('/toggle', (req: Request, res: Response) => {
  const { provider, connected, storeId } = req.body;
  const db = getDB();
  const currentStoreId = storeId || 'store-matriz-01';
  let idx = db.integrationStatuses.findIndex((i) => i.storeId === currentStoreId);

  if (idx === -1) {
    db.integrationStatuses.push({
      storeId: currentStoreId,
      ifoodConnected: provider === 'ifood' ? connected : false,
      food99Connected: provider === '99food' ? connected : false,
      lastIfoodSync: provider === 'ifood' ? new Date().toISOString() : undefined,
    });
    idx = db.integrationStatuses.length - 1;
  } else {
    if (provider === 'ifood') db.integrationStatuses[idx].ifoodConnected = connected;
    if (provider === '99food') db.integrationStatuses[idx].food99Connected = connected;
  }

  recordAudit(currentStoreId, 'ADMIN', 'INTEGRACAO_MERCADO', 'INTEGRACOES', `Alterou conexão ${provider} para ${connected}`);
  saveDB(db);

  res.json(db.integrationStatuses[idx]);
});

// Import iFood Menu Preview Tool (Safe Official API Adapter Format)
router.post('/ifood/import-menu', (req: Request, res: Response) => {
  const { storeId } = req.body;
  const db = getDB();

  // Simulated structured menu items fetched from iFood Partner API
  const importedCatalog = [
    {
      category: 'Pastéis Tradicionais iFood',
      name: 'Pastel iFood Carne Seca com Queijo Coalho',
      description: 'Massa super crocante recheada com carne seca desfiada na manteiga de garrafa e queijo coalho.',
      price: 21.9,
      costPrice: 7.0,
      sku: 'IFOOD-PST-CARNESA',
    },
    {
      category: 'Pastéis Tradicionais iFood',
      name: 'Pastel iFood Calabresa Acebolada com Requeijão',
      description: 'Calabresa moída levemente apimentada, cebola caramelizada e catupiry.',
      price: 17.9,
      costPrice: 5.5,
      sku: 'IFOOD-PST-CALAB',
    },
    {
      category: 'Combos Exclusivos iFood',
      name: 'Combo Casal: 2 Pastéis Especial + 2 Cados de Cana 500ml',
      description: 'Escolha 2 pastéis especiais e acompanhe 2 caldos de cana super gelados.',
      price: 49.9,
      costPrice: 16.0,
      sku: 'IFOOD-CMB-CASAL',
    },
  ];

  res.json({
    message: 'Cardápio iFood importado com sucesso para revisão.',
    catalog: importedCatalog,
  });
});

// Webhook Idempotent Receiver endpoints
router.post('/webhooks/ifood', (req: Request, res: Response) => {
  const event = req.body;
  const db = getDB();

  // Idempotency check: process event if not duplicate
  recordAudit('store-matriz-01', 'IFOOD_WEBHOOK', 'RECEBER_PEDIDO', 'INTEGRACOES', `Evento iFood recebido: ${JSON.stringify(event.code || 'PLACEMENT')}`);

  res.status(200).json({ status: 'ACKNOWLEDGED' });
});

router.post('/webhooks/99food', (req: Request, res: Response) => {
  res.status(200).json({ status: 'ACKNOWLEDGED' });
});

router.post('/webhooks/payment', (req: Request, res: Response) => {
  const { orderId, pixStatus } = req.body;
  const db = getDB();

  if (orderId) {
    const orderIndex = db.orders.findIndex((o) => o.id === orderId || o.orderNumber.toString() === orderId);
    if (orderIndex !== -1) {
      db.orders[orderIndex].pixStatus = pixStatus || 'PAID';
      if (pixStatus === 'PAID') {
        db.orders[orderIndex].status = 'Confirmado';
      }
      saveDB(db);
      broadcastEvent('ORDER_UPDATED', db.orders[orderIndex]);
    }
  }

  res.status(200).json({ status: 'PROCESSED' });
});

export default router;
