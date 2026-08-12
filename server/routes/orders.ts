import { Router, Response } from 'express';
import { verifyToken, requirePermission, AuthRequest } from '../auth';
import { getDB, saveDB, recordAudit } from '../db';
import { Order, OrderStatus, Notification } from '../../src/types';
import { broadcastEvent } from '../sse';

const router = Router();

// Get orders with filters
router.get('/', (req, res) => {
  const db = getDB();
  const { storeId, status, origin, type, date, search, driverId } = req.query;

  let orders = db.orders;

  if (storeId) {
    orders = orders.filter((o) => o.storeId === storeId);
  }
  if (status) {
    orders = orders.filter((o) => o.status === status);
  }
  if (origin) {
    orders = orders.filter((o) => o.origin === origin);
  }
  if (type) {
    orders = orders.filter((o) => o.type === type);
  }
  if (driverId) {
    orders = orders.filter((o) => o.driverId === driverId);
  }
  if (search) {
    const q = (search as string).toLowerCase();
    orders = orders.filter(
      (o) =>
        o.orderNumber.toString().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.includes(q) ||
        (o.tableNumber && o.tableNumber.includes(q)) ||
        (o.commandNumber && o.commandNumber.includes(q))
    );
  }

  // Sort descending by order date
  orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json(orders);
});

// Pedidos Abertos specific endpoint
router.get('/open', (req, res) => {
  const db = getDB();
  const storeId = req.query.storeId as string || 'store-matriz-01';

  // Open orders are active orders in Mesa/Comanda or pending statuses
  const openOrders = db.orders.filter(
    (o) =>
      o.storeId === storeId &&
      o.status !== 'Entregue' &&
      o.status !== 'Cancelado'
  );

  const openTablesAndCommandsCount = openOrders.filter((o) => o.origin === 'Mesa' || o.origin === 'Balcão' || o.tableNumber || o.commandNumber).length;
  const totalOpenValue = openOrders.reduce((sum, o) => sum + o.total, 0);

  res.json({
    count: openOrders.length,
    openTablesAndCommandsCount,
    totalOpenValue,
    orders: openOrders,
  });
});

// Get order by ID
router.get('/:id', (req, res) => {
  const db = getDB();
  const order = db.orders.find((o) => o.id === req.params.id || o.orderNumber.toString() === req.params.id);
  if (!order) {
    res.status(404).json({ error: 'Pedido não encontrado.' });
    return;
  }
  res.json(order);
});

// Create new Order
router.post('/', (req, res) => {
  const {
    storeId,
    type,
    origin,
    customerName,
    customerPhone,
    deliveryAddress,
    tableNumber,
    commandNumber,
    items,
    subtotal,
    discount,
    deliveryFee,
    additionalFee,
    total,
    payments,
    notes,
    scheduledFor,
  } = req.body;

  if (!items || !items.length) {
    res.status(400).json({ error: 'O pedido deve possuir ao menos um item.' });
    return;
  }

  const db = getDB();
  const store = db.stores.find((s) => s.id === (storeId || 'store-matriz-01')) || db.stores[0];

  // Auto-increment order number
  const maxOrderNumber = db.orders.reduce((max, o) => (o.orderNumber > max ? o.orderNumber : max), 1000);
  const newOrderNumber = maxOrderNumber + 1;

  // Generate PIX payload if PIX selected
  const hasPix = payments && payments.some((p: any) => p.method === 'PIX');
  const pixQrCode = hasPix
    ? `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=00020126580014BR.GOV.BCB.PIX0136${store.cnpj.replace(/\D/g, '')}520400005303986540${total.toFixed(2)}5802BR5925${encodeURIComponent(store.name.slice(0, 25))}6009SAO_PAULO62070503***6304`
    : undefined;
  const pixCopyPaste = hasPix
    ? `00020126580014BR.GOV.BCB.PIX013612345678000190520400005303986540${total.toFixed(2)}5802BR5925IMPERIO_DO_PASTEL6009SAO_PAULO620705031001630489A1`
    : undefined;

  const newOrder: Order = {
    id: `ord-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    orderNumber: newOrderNumber,
    storeId: store.id,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'Aguardando',
    type: type || 'DELIVERY',
    origin: origin || 'PDV',
    customerName: customerName || 'Cliente Balcão',
    customerPhone: customerPhone || '(11) 90000-0000',
    deliveryAddress,
    tableNumber,
    commandNumber,
    items,
    subtotal: Number(subtotal || total),
    discount: Number(discount || 0),
    deliveryFee: Number(deliveryFee || 0),
    additionalFee: Number(additionalFee || 0),
    total: Number(total),
    payments: payments || [],
    changeDue: payments && payments[0]?.change ? Number(payments[0].change) : 0,
    notes,
    scheduledFor,
    pixQrCode,
    pixCopyPaste,
    pixStatus: hasPix ? 'PENDING' : undefined,
  };

  db.orders.unshift(newOrder);

  // Automatic Inventory Deduction for tracked products
  items.forEach((item: any) => {
    const prod = db.products.find((p) => p.id === item.productId);
    if (prod && prod.trackInventory) {
      prod.stockQty = Math.max(0, prod.stockQty - item.quantity);
    }
  });

  // Create notification
  const notif: Notification = {
    id: `notif-${Date.now()}`,
    storeId: store.id,
    title: `Novo Pedido #${newOrderNumber} (${newOrder.origin})`,
    message: `${newOrder.customerName} - Total R$ ${newOrder.total.toFixed(2)}`,
    type: 'INFO',
    read: false,
    createdAt: new Date().toISOString(),
  };
  db.notifications.unshift(notif);

  recordAudit(store.id, 'SISTEMA', 'CRIAR_PEDIDO', 'PEDIDOS', `Novo pedido #${newOrderNumber} criado via ${origin}`);
  saveDB(db);

  // Broadcast to all active clients (PDV, KDS, Garçom, Dashboard)
  broadcastEvent('ORDER_CREATED', newOrder);

  res.status(201).json(newOrder);
});

// Update Order status
router.patch('/:id/status', (req, res) => {
  const { status, cancellationReason } = req.body;
  if (!status) {
    res.status(400).json({ error: 'Status é obrigatório.' });
    return;
  }

  const db = getDB();
  const index = db.orders.findIndex((o) => o.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Pedido não encontrado.' });
    return;
  }

  const order = db.orders[index];
  order.status = status as OrderStatus;
  order.updatedAt = new Date().toISOString();

  if (status === 'Cancelado') {
    order.cancellationReason = cancellationReason || 'Cancelado pelo operador';
  }

  // If delivered or paid, update table if associated
  if (order.tableNumber && (status === 'Entregue' || status === 'Cancelado')) {
    const tableIndex = db.tables.findIndex((t) => t.number === order.tableNumber && t.storeId === order.storeId);
    if (tableIndex !== -1 && status === 'Entregue') {
      db.tables[tableIndex].status = 'FECHADA';
      db.tables[tableIndex].currentOrderId = undefined;
    }
  }

  recordAudit(order.storeId, 'OPERADOR', 'ALTERAR_STATUS_PEDIDO', 'PEDIDOS', `Pedido #${order.orderNumber} alterado para ${status}`);
  saveDB(db);

  broadcastEvent('ORDER_UPDATED', order);

  res.json(order);
});

// Assign Driver to Order
router.patch('/:id/assign-driver', verifyToken, (req: AuthRequest, res: Response) => {
  const { driverId } = req.body;
  const db = getDB();
  const orderIndex = db.orders.findIndex((o) => o.id === req.params.id);
  if (orderIndex === -1) {
    res.status(404).json({ error: 'Pedido não encontrado.' });
    return;
  }

  const driver = db.drivers.find((d) => d.id === driverId);
  if (!driver) {
    res.status(404).json({ error: 'Entregador não encontrado.' });
    return;
  }

  db.orders[orderIndex].driverId = driver.id;
  db.orders[orderIndex].driverName = driver.name;
  db.orders[orderIndex].status = 'Em entrega';
  db.orders[orderIndex].updatedAt = new Date().toISOString();

  driver.status = 'EM_ENTREGA';
  driver.activeDeliveriesCount += 1;

  saveDB(db);
  broadcastEvent('ORDER_UPDATED', db.orders[orderIndex]);

  res.json(db.orders[orderIndex]);
});

// Generate thermal printer text view
router.get('/:id/print', (req, res) => {
  const db = getDB();
  const order = db.orders.find((o) => o.id === req.params.id);
  if (!order) {
    res.status(404).json({ error: 'Pedido não encontrado.' });
    return;
  }

  const store = db.stores.find((s) => s.id === order.storeId) || db.stores[0];

  const receipt = `
========================================
         ${store.name.toUpperCase()}
     ${store.address.street}, ${store.address.number} - ${store.address.neighborhood}
     Tel: ${store.phone} | CNPJ: ${store.cnpj}
========================================
PEDIDO: #${order.orderNumber}  | DATA: ${new Date(order.createdAt).toLocaleString('pt-BR')}
TIPO: ${order.type} | ORIGEM: ${order.origin}
CLIENTE: ${order.customerName}
FONE: ${order.customerPhone}
${order.deliveryAddress ? `ENDEREÇO: ${order.deliveryAddress.street}, ${order.deliveryAddress.number} - ${order.deliveryAddress.neighborhood}` : ''}
${order.tableNumber ? `MESA: ${order.tableNumber}` : ''}
${order.commandNumber ? `COMANDA: ${order.commandNumber}` : ''}
----------------------------------------
QTD  ITEM                             SUBTOTAL
----------------------------------------
${order.items
  .map(
    (item) =>
      `${item.quantity}x ${item.productName.padEnd(28).slice(0, 28)} R$ ${item.subtotal.toFixed(2)}${
        item.selectedOptions.length ? '\n   ' + item.selectedOptions.map((o) => `+ ${o.optionName}`).join('\n   ') : ''
      }${item.notes ? '\n   Obs: ' + item.notes : ''}`
  )
  .join('\n')}
----------------------------------------
SUBTOTAL:                             R$ ${order.subtotal.toFixed(2)}
DESCONTO:                             R$ ${order.discount.toFixed(2)}
TAXA DE ENTREGA:                      R$ ${order.deliveryFee.toFixed(2)}
TOTAL GERAL:                          R$ ${order.total.toFixed(2)}
----------------------------------------
FORMA DE PAGAMENTO:
${order.payments.map((p) => `${p.method}: R$ ${p.amount.toFixed(2)}`).join('\n') || 'Aguardando Pagamento'}
${order.changeDue > 0 ? `TROCO PARA: R$ ${order.changeDue.toFixed(2)}` : ''}
${order.notes ? `\nOBSERVAÇÃO GERAL: ${order.notes}` : ''}
========================================
     Obrigado pela preferência! 🥟
========================================
  `;

  res.type('text/plain').send(receipt);
});

export default router;
