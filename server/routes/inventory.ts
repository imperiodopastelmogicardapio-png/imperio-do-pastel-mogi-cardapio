import { Router } from 'express';
import { getDB, saveDB, recordAudit } from '../db';
import { InventoryItem, InventoryMovement } from '../../src/types';

const router = Router();

// Get inventory items
router.get('/', (req, res) => {
  const db = getDB();
  const storeId = req.query.storeId as string || 'store-matriz-01';
  res.json(db.inventoryItems.filter((i) => i.storeId === storeId));
});

// Add new inventory item
router.post('/', (req, res) => {
  const { name, category, unit, currentStock, minStock, unitCost, supplierName, storeId } = req.body;
  if (!name) {
    res.status(400).json({ error: 'Nome do insumo é obrigatório.' });
    return;
  }

  const db = getDB();
  const newItem: InventoryItem = {
    id: `inv-${Date.now()}`,
    storeId: storeId || 'store-matriz-01',
    name,
    category: category || 'Geral',
    unit: unit || 'un',
    currentStock: Number(currentStock || 0),
    minStock: Number(minStock || 5),
    unitCost: Number(unitCost || 0),
    supplierName,
    lastRestockDate: new Date().toISOString(),
  };

  db.inventoryItems.push(newItem);
  recordAudit(newItem.storeId, 'OPERADOR', 'CRIAR_INSUMO', 'ESTOQUE', `Cadastrou o insumo ${name}`);
  saveDB(db);

  res.status(201).json(newItem);
});

// Record stock movement (Entry/Exit/Loss/Adjustment)
router.post('/movements', (req, res) => {
  const { inventoryItemId, type, quantity, notes, userEmail, storeId } = req.body;
  if (!inventoryItemId || !type || quantity === undefined) {
    res.status(400).json({ error: 'Insumo, tipo e quantidade são obrigatórios.' });
    return;
  }

  const db = getDB();
  const itemIndex = db.inventoryItems.findIndex((i) => i.id === inventoryItemId);
  if (itemIndex === -1) {
    res.status(404).json({ error: 'Insumo não encontrado.' });
    return;
  }

  const item = db.inventoryItems[itemIndex];
  const previousStock = item.currentStock;
  const qtyNum = Number(quantity);

  let newStock = previousStock;
  if (type === 'ENTRADA' || type === 'PRODUCAO') {
    newStock += qtyNum;
  } else if (type === 'SAIDA' || type === 'PERDA' || type === 'VENDA') {
    newStock = Math.max(0, previousStock - qtyNum);
  } else if (type === 'AJUSTE') {
    newStock = qtyNum;
  }

  item.currentStock = newStock;
  if (type === 'ENTRADA') {
    item.lastRestockDate = new Date().toISOString();
  }

  const mov: InventoryMovement = {
    id: `mov-${Date.now()}`,
    storeId: storeId || item.storeId,
    inventoryItemId,
    inventoryItemName: item.name,
    type,
    quantity: qtyNum,
    previousStock,
    newStock,
    costUnit: item.unitCost,
    notes: notes || '',
    userEmail: userEmail || 'operador@pastelariapro.com.br',
    createdAt: new Date().toISOString(),
  };

  db.inventoryMovements.unshift(mov);
  recordAudit(item.storeId, userEmail || 'OPERADOR', 'MOVIMENTO_ESTOQUE', 'ESTOQUE', `Movimentação ${type} de ${qtyNum} ${item.unit} em ${item.name}`);
  saveDB(db);

  res.status(201).json({ item, movement: mov });
});

// Movements log
router.get('/movements', (req, res) => {
  const db = getDB();
  const storeId = req.query.storeId as string || 'store-matriz-01';
  res.json(db.inventoryMovements.filter((m) => m.storeId === storeId));
});

export default router;
