import { Router, Response } from 'express';
import { verifyToken, requirePermission, AuthRequest } from '../auth';
import { getDB, saveDB, recordAudit } from '../db';
import { Product, Category } from '../../src/types';

const router = Router();

// Get categories
router.get('/categories', (req, res) => {
  const db = getDB();
  const storeId = req.query.storeId as string;
  const categories = storeId ? db.categories.filter((c) => c.storeId === storeId) : db.categories;
  res.json(categories);
});

// Create category
router.post('/categories', verifyToken, requirePermission('products'), (req: AuthRequest, res: Response) => {
  const { name, storeId, icon, displayOrder } = req.body;
  if (!name) {
    res.status(400).json({ error: 'Nome da categoria é obrigatório.' });
    return;
  }

  const db = getDB();
  const newCat: Category = {
    id: `cat-${Date.now()}`,
    storeId: storeId || req.user!.storeId,
    name,
    icon,
    displayOrder: displayOrder || db.categories.length + 1,
    active: true,
  };

  db.categories.push(newCat);
  saveDB(db);
  res.status(201).json(newCat);
});

// Get products
router.get('/products', (req, res) => {
  const db = getDB();
  const storeId = req.query.storeId as string;
  const categoryId = req.query.categoryId as string;

  let products = db.products;
  if (storeId) {
    products = products.filter((p) => p.storeId === storeId);
  }
  if (categoryId) {
    products = products.filter((p) => p.categoryId === categoryId);
  }

  res.json(products);
});

// Create product
router.post('/products', verifyToken, requirePermission('products'), (req: AuthRequest, res: Response) => {
  const { name, price, categoryId, storeId, sku, description, costPrice, imageUrl, optionGroups, trackInventory, stockQty } = req.body;
  if (!name || price === undefined || !categoryId) {
    res.status(400).json({ error: 'Nome, preço e categoria são obrigatórios.' });
    return;
  }

  const db = getDB();
  const newProduct: Product = {
    id: `prod-${Date.now()}`,
    storeId: storeId || req.user!.storeId,
    categoryId,
    sku: sku || `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
    name,
    description: description || '',
    price: Number(price),
    costPrice: Number(costPrice || 0),
    imageUrl: imageUrl || 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80',
    available: true,
    trackInventory: Boolean(trackInventory),
    stockQty: Number(stockQty || 100),
    minStockQty: 10,
    optionGroups: optionGroups || [],
    createdAt: new Date().toISOString(),
  };

  db.products.push(newProduct);
  recordAudit(req.user!.storeId, req.user!.email, 'CRIAR_PRODUTO', 'PRODUTOS', `Cadastrou o produto ${name} por R$ ${price}`);
  saveDB(db);

  res.status(201).json(newProduct);
});

// Update product
router.put('/products/:id', verifyToken, requirePermission('products'), (req: AuthRequest, res: Response) => {
  const db = getDB();
  const index = db.products.findIndex((p) => p.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Produto não encontrado.' });
    return;
  }

  db.products[index] = {
    ...db.products[index],
    ...req.body,
  };

  recordAudit(req.user!.storeId, req.user!.email, 'ATUALIZAR_PRODUTO', 'PRODUTOS', `Atualizou produto ${db.products[index].name}`);
  saveDB(db);

  res.json(db.products[index]);
});

// Toggle availability
router.patch('/products/:id/toggle', verifyToken, requirePermission('products'), (req: AuthRequest, res: Response) => {
  const db = getDB();
  const index = db.products.findIndex((p) => p.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Produto não encontrado.' });
    return;
  }

  db.products[index].available = !db.products[index].available;
  recordAudit(req.user!.storeId, req.user!.email, 'STATUS_PRODUTO', 'PRODUTOS', `Alterou disponibilidade do produto ${db.products[index].name} para ${db.products[index].available}`);
  saveDB(db);

  res.json(db.products[index]);
});

// Delete product
router.delete('/products/:id', verifyToken, requirePermission('products'), (req: AuthRequest, res: Response) => {
  const db = getDB();
  const index = db.products.findIndex((p) => p.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Produto não encontrado.' });
    return;
  }

  const deleted = db.products.splice(index, 1)[0];
  recordAudit(req.user!.storeId, req.user!.email, 'EXCLUIR_PRODUTO', 'PRODUTOS', `Excluiu o produto ${deleted.name}`);
  saveDB(db);

  res.json({ message: 'Produto removido com sucesso.', product: deleted });
});

export default router;
