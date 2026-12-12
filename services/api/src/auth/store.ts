import { sql } from '../db';

export type AdminRole = 'admin' | 'superadmin';

export interface AdminUser {
  id: number;
  email: string;
  name: string;
  role: AdminRole;
  isActive: boolean;
  tokenVersion: number;
  passwordHash: string;
}

export interface AdminStore {
  findByEmail(email: string): Promise<AdminUser | null>;
  findById(id: number): Promise<AdminUser | null>;
  touchLogin(id: number): Promise<void>;
}

type Row = {
  id: number; email: string; name: string; role: AdminRole;
  is_active: boolean; token_version: number; password_hash: string;
};

const toUser = (r: Row | undefined): AdminUser | null => (r ? {
  id: r.id, email: r.email, name: r.name, role: r.role,
  isActive: r.is_active, tokenVersion: r.token_version, passwordHash: r.password_hash,
} : null);

const cols = 'id, email, name, role, is_active, token_version, password_hash';

export const neonAdminStore: AdminStore = {
  async findByEmail(email) {
    const rows = (await sql.query(`SELECT ${cols} FROM admin_users WHERE email = $1`, [email])) as Row[];
    return toUser(rows[0]);
  },
  async findById(id) {
    const rows = (await sql.query(`SELECT ${cols} FROM admin_users WHERE id = $1`, [id])) as Row[];
    return toUser(rows[0]);
  },
  async touchLogin(id) {
    await sql.query('UPDATE admin_users SET last_login_at = now() WHERE id = $1', [id]);
  },
};

// Public shape sent to the dashboard. Never includes the password hash.
export const publicUser = (u: AdminUser) => ({ id: u.id, email: u.email, name: u.name, role: u.role });
