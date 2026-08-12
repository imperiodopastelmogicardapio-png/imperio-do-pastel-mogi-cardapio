import { Router, Response } from 'express';
import { authenticateUser, verifyToken, requirePermission, AuthRequest } from '../auth';
import { getDB, saveDB, recordAudit } from '../db';
import { User } from '../../src/types';

const router = Router();

// Login endpoint
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: 'E-mail e senha são obrigatórios.' });
    return;
  }

  const result = authenticateUser(email, password);
  if (!result) {
    res.status(401).json({ error: 'Credenciais inválidas. Verifique seu e-mail e senha.' });
    return;
  }

  res.json({ user: result.user, token: result.token });
});

// Current User profile
router.get('/me', verifyToken, (req: AuthRequest, res: Response) => {
  res.json({ user: req.user });
});

// List users for store
router.get('/users', verifyToken, requirePermission('employees'), (req: AuthRequest, res: Response) => {
  const db = getDB();
  const storeId = req.query.storeId as string || req.user!.storeId;
  const users = db.users.filter((u) => u.storeId === storeId || req.user!.role === 'ADMIN');
  res.json(users);
});

// Create new employee/user
router.post('/users', verifyToken, requirePermission('employees'), (req: AuthRequest, res: Response) => {
  const { name, email, role, storeId, permissions } = req.body;
  if (!name || !email || !role) {
    res.status(400).json({ error: 'Nome, e-mail e cargo são obrigatórios.' });
    return;
  }

  const db = getDB();
  if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    res.status(400).json({ error: 'E-mail já cadastrado no sistema.' });
    return;
  }

  const newUser: User = {
    id: `usr-${Date.now()}`,
    name,
    email,
    role,
    storeId: storeId || req.user!.storeId,
    active: true,
    permissions: permissions || {
      dashboard: true,
      orders: true,
      pdv: true,
      tables: true,
      commands: true,
      kds: true,
      delivery: true,
      products: false,
      inventory: false,
      customers: true,
      crm: false,
      loyalty: false,
      marketing: false,
      whatsapp: false,
      financial: false,
      reports: false,
      employees: false,
      integrations: false,
      multiStore: false,
      settings: false,
    },
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  recordAudit(req.user!.storeId, req.user!.email, 'CRIAR_USUARIO', 'FUNCIONARIOS', `Criou o funcionário ${name} (${email}) com cargo ${role}`);
  saveDB(db);

  res.status(201).json(newUser);
});

// Update user permissions or status
router.put('/users/:id', verifyToken, requirePermission('employees'), (req: AuthRequest, res: Response) => {
  const db = getDB();
  const index = db.users.findIndex((u) => u.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: 'Usuário não encontrado.' });
    return;
  }

  const { name, role, permissions, active } = req.body;
  db.users[index] = {
    ...db.users[index],
    name: name !== undefined ? name : db.users[index].name,
    role: role !== undefined ? role : db.users[index].role,
    permissions: permissions !== undefined ? permissions : db.users[index].permissions,
    active: active !== undefined ? active : db.users[index].active,
  };

  recordAudit(req.user!.storeId, req.user!.email, 'ATUALIZAR_USUARIO', 'FUNCIONARIOS', `Atualizou dados do funcionário ${db.users[index].name}`);
  saveDB(db);

  res.json(db.users[index]);
});

export default router;
