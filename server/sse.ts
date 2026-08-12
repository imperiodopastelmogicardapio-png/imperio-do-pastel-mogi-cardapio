import { Response } from 'express';

const sseClients: { id: string; res: Response }[] = [];

export function addSseClient(id: string, res: Response): void {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');

  // Send handshake initial ping
  res.write(`data: ${JSON.stringify({ type: 'CONNECTED', id })}\n\n`);

  sseClients.push({ id, res });

  reqClosedListener(id, res);
}

function reqClosedListener(id: string, res: Response) {
  res.on('close', () => {
    const idx = sseClients.findIndex((c) => c.id === id);
    if (idx !== -1) {
      sseClients.splice(idx, 1);
    }
  });
}

export function broadcastEvent(type: string, data: any): void {
  const payload = JSON.stringify({ type, data, timestamp: new Date().toISOString() });
  sseClients.forEach((client) => {
    try {
      client.res.write(`data: ${payload}\n\n`);
    } catch (e) {
      // ignore broken client pipe
    }
  });
}
