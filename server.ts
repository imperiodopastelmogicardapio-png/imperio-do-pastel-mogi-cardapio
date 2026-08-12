import express from 'express';
import path from 'path';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

import authRoutes from './server/routes/auth';
import storeRoutes from './server/routes/stores';
import productRoutes from './server/routes/products';
import orderRoutes from './server/routes/orders';
import tableRoutes from './server/routes/tables';
import kdsRoutes from './server/routes/kds';
import deliveryRoutes from './server/routes/delivery';
import inventoryRoutes from './server/routes/inventory';
import financialRoutes from './server/routes/financial';
import customerRoutes from './server/routes/customers';
import whatsappRoutes from './server/routes/whatsapp';
import aiRoutes from './server/routes/ai';
import integrationRoutes from './server/routes/integrations';
import reportRoutes from './server/routes/reports';
import auditRoutes from './server/routes/audit';

import { addSseClient } from './server/sse';
import { getDB } from './server/db';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // Initialize DB seed on startup
  getDB();

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', app: 'Pastelaria Pro', timestamp: new Date().toISOString() });
  });

  // SSE Real-time Event Stream
  app.get('/api/events', (req, res) => {
    const clientId = `client-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    addSseClient(clientId, res);
  });

  // API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/stores', storeRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/tables', tableRoutes);
  app.use('/api/kds', kdsRoutes);
  app.use('/api/delivery', deliveryRoutes);
  app.use('/api/inventory', inventoryRoutes);
  app.use('/api/financial', financialRoutes);
  app.use('/api/customers', customerRoutes);
  app.use('/api/whatsapp', whatsappRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/integrations', integrationRoutes);
  app.use('/api/reports', reportRoutes);
  app.use('/api/audit', auditRoutes);

  // Vite middleware for development vs Static serving in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Pastelaria Pro] Servidor rodando em http://0.0.0.0:${PORT}`);
  });
}

startServer();
