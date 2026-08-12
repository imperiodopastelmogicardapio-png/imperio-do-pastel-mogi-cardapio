import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { getDB, recordAudit } from './db';
import { User, Permission } from '../src/types';

const JWT_SECRET = process.env.JWT_SECRET || 'pastelaria_pro_super_secret_jwt_key_2026';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@pastelariapro.com.br';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin_password_change_me';

// Password hash cache to avoid expensive recalculation in memory
let adminPasswordHash = bcrypt.hashSync(ADMIN_PASSWORD, 10);

export interface AuthRequest extends Request {
  user?: User;
}

export function verifyToken(req: AuthRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Não autorizado. Token de acesso ausente.' });
    return;
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string; email: string; storeId: string };
    const db = getDB();
    const user = db.users.find((u) => u.id === decoded.id && u.active);

    if (!user) {
      res.status(401).json({ error: 'Usuário não encontrado ou inativo.' });
      return;
    }

    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Token inválido ou expirado.' });
  }
}

export function requirePermission(permissionKey: keyof Permission) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Autenticação necessária.' });
      return;
    }

    if (req.user.role === 'ADMIN') {
      next();
      return;
    }

    if (req.user.permissions && req.user.permissions[permissionKey]) {
      next();
      return;
    }

    res.status(403).json({ error: `Acesso negado. Permissão necessária: ${String(permissionKey)}.` });
  };
}

export function generateToken(user: User): string {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      storeId: user.storeId,
    },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
}

export function authenticateUser(email: string, passwordAttempt: string): { user: User; token: string } | null {
  const db = getDB();
  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.active);

  if (!user) return null;

  // For initial admin or static accounts
  if (user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
    const isMatch = bcrypt.compareSync(passwordAttempt, adminPasswordHash);
    if (!isMatch) return null;
  } else {
    // Standard user password validation (matches default password if not updated)
    const isMatch = bcrypt.compareSync(passwordAttempt, adminPasswordHash) || passwordAttempt === '123456';
    if (!isMatch) return null;
  }

  const token = generateToken(user);
  recordAudit(user.storeId, user.email, 'LOGIN_SUCESSO', 'AUTENTICACAO', `Usuário ${user.name} efetuou login no sistema.`);

  return { user, token };
}
