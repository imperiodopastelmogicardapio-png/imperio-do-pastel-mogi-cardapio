import { Router } from 'express';
import { getDB, saveDB } from '../db';
import { WhatsAppConnection } from '../../src/types';

const router = Router();

// Get WhatsApp status
router.get('/', (req, res) => {
  const db = getDB();
  const storeId = req.query.storeId as string || 'store-matriz-01';
  const conn = db.whatsappConnections.find((w) => w.storeId === storeId) || {
    storeId,
    connected: false,
    status: 'DISCONNECTED',
    aiBotEnabled: false,
    aiBotGreeting: 'Olá! Como posso ajudar?',
    aiPromptRules: 'Assistente virtual de pastelaria.',
  };
  res.json(conn);
});

// Update WhatsApp connection / AI settings
router.put('/', (req, res) => {
  const db = getDB();
  const storeId = req.body.storeId || 'store-matriz-01';
  const idx = db.whatsappConnections.findIndex((w) => w.storeId === storeId);

  if (idx !== -1) {
    db.whatsappConnections[idx] = { ...db.whatsappConnections[idx], ...req.body };
  } else {
    db.whatsappConnections.push({
      storeId,
      connected: true,
      status: 'CONNECTED',
      aiBotEnabled: true,
      aiBotGreeting: 'Olá! Bem-vindo!',
      aiPromptRules: 'Assistente da pastelaria.',
      ...req.body,
    });
  }

  saveDB(db);
  res.json(db.whatsappConnections.find((w) => w.storeId === storeId));
});

// Send notification message trigger (simulated official WhatsApp API payload)
router.post('/send-notification', (req, res) => {
  const { phone, template, orderNumber, status } = req.body;
  if (!phone || !template) {
    res.status(400).json({ error: 'Telefone e template são obrigatórios.' });
    return;
  }

  res.json({
    success: true,
    messageId: `msg-${Date.now()}`,
    status: 'SENT',
    details: `Notificação WhatsApp enviada para ${phone} via template ${template} referente ao pedido #${orderNumber || ''}`,
  });
});

export default router;
