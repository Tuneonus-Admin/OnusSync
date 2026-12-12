import jwt from 'jsonwebtoken';
import { config } from '../config';
import type { AdminRole } from './store';

export interface AccessPayload { sub: string; email: string; name: string; role: AdminRole }
export interface RefreshPayload { sub: string; ver: number }

export const authConfigured = () => Boolean(config.jwt.accessSecret && config.jwt.refreshSecret);

export function signAccess(p: AccessPayload): string {
  return jwt.sign(p, config.jwt.accessSecret, {
    expiresIn: config.jwt.accessExpiry as jwt.SignOptions['expiresIn'],
    algorithm: 'HS256',
  });
}

export function signRefresh(p: RefreshPayload): string {
  return jwt.sign(p, config.jwt.refreshSecret, { expiresIn: `${config.jwt.refreshExpiryDays}d`, algorithm: 'HS256' });
}

function verify<T>(token: string, secret: string): T | null {
  try {
    return jwt.verify(token, secret, { algorithms: ['HS256'] }) as T;
  } catch {
    return null;
  }
}

export const verifyAccess = (t: string) => verify<AccessPayload>(t, config.jwt.accessSecret);
export const verifyRefresh = (t: string) => verify<RefreshPayload>(t, config.jwt.refreshSecret);
