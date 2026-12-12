import type { NextFunction, Request, Response } from 'express';
import { authConfigured, verifyAccess, type AccessPayload } from './jwt';
import type { AdminRole } from './store';

// Protects admin routes: needs a valid access token in the Authorization header.
export function requireAuth(allowedRoles: AdminRole[] = ['admin', 'superadmin']) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!authConfigured()) return res.status(503).json({ success: false, message: 'Admin login is not configured.' });
    const header = req.get('authorization') ?? '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    const decoded = token ? verifyAccess(token) : null;
    if (!decoded) return res.status(401).json({ success: false, message: 'Invalid or expired token' });
    if (!allowedRoles.includes(decoded.role)) {
      return res.status(403).json({ success: false, message: 'Forbidden: Insufficient permissions' });
    }
    res.locals.admin = decoded;
    next();
  };
}

export const currentAdmin = (res: Response) => res.locals.admin as AccessPayload;
