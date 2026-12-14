import { sql } from '../db';
import { hashIp } from '../leads/store';
import type { ApplicationInput, ApplicationStatus, RoleStatus } from './schema';

export interface RoleInput {
  slug: string; title: string; department: string | null; location: string | null; employmentType: string | null;
  workMode: string | null; summary: string; descriptionMd: string; descriptionHtml: string; status: RoleStatus;
}

export interface Role extends RoleInput {
  id: number; openedAt: string | null; createdBy: string | null; createdAt: string; updatedAt: string;
  applicationCount?: number;
}

export interface Application {
  id: number; roleId: number | null; roleTitle: string; roleSlug: string | null; name: string; email: string;
  phone: string; location: string | null; experience: string | null; resumeUrl: string; linkedinUrl: string | null;
  portfolioUrl: string | null; message: string | null; status: ApplicationStatus; notes: string | null;
  alertError: string | null; createdAt: string; updatedAt: string;
}

export interface ApplicationFilters {
  page: number; limit: number; roleId?: number; status?: ApplicationStatus; search?: string;
}

export interface ApplicationStats {
  total: number;
  byStatus: Record<string, number>;
  byRole: { roleTitle: string; count: number }[];
}

export interface CareersStore {
  applicationStats(): Promise<ApplicationStats>;
  listOpenRoles(): Promise<Role[]>;
  getOpenRole(slug: string): Promise<Role | null>;
  listRoles(f: { status?: RoleStatus; search?: string }): Promise<Role[]>;
  getRole(id: number): Promise<Role | null>;
  slugTaken(slug: string, exceptId?: number): Promise<boolean>;
  createRole(input: RoleInput, createdBy: string): Promise<Role>;
  updateRole(id: number, input: RoleInput): Promise<Role | null>;
  setRoleStatus(id: number, status: RoleStatus): Promise<Role | null>;
  removeRole(id: number): Promise<boolean>;
  insertApplication(role: Role, a: ApplicationInput, meta: { ip: string; userAgent: string }): Promise<number>;
  setAlertError(id: number, error: string | null): Promise<void>;
  listApplications(f: ApplicationFilters): Promise<{ rows: Application[]; total: number }>;
  updateApplication(id: number, patch: { status?: ApplicationStatus; notes?: string | null }): Promise<Application | null>;
  removeApplication(id: number): Promise<boolean>;
}

type RoleRow = {
  id: number; slug: string; title: string; department: string | null; location: string | null;
  employment_type: string | null; work_mode: string | null; summary: string; description_md: string;
  description_html: string; status: RoleStatus; opened_at: string | null; created_by: string | null;
  created_at: string; updated_at: string; application_count?: string | number;
};

type AppRow = {
  id: number; role_id: number | null; role_title: string; role_slug: string | null; name: string; email: string;
  phone: string; location: string | null; experience: string | null; resume_url: string; linkedin_url: string | null;
  portfolio_url: string | null; message: string | null; status: ApplicationStatus; notes: string | null;
  alert_error: string | null; created_at: string; updated_at: string;
};

const toRole = (r: RoleRow): Role => ({
  id: r.id, slug: r.slug, title: r.title, department: r.department, location: r.location,
  employmentType: r.employment_type, workMode: r.work_mode, summary: r.summary, descriptionMd: r.description_md,
  descriptionHtml: r.description_html, status: r.status, openedAt: r.opened_at, createdBy: r.created_by,
  createdAt: r.created_at, updatedAt: r.updated_at,
  ...(r.application_count !== undefined ? { applicationCount: Number(r.application_count) } : {}),
});

const toApp = (r: AppRow): Application => ({
  id: r.id, roleId: r.role_id, roleTitle: r.role_title, roleSlug: r.role_slug, name: r.name, email: r.email,
  phone: r.phone, location: r.location, experience: r.experience, resumeUrl: r.resume_url, linkedinUrl: r.linkedin_url,
  portfolioUrl: r.portfolio_url, message: r.message, status: r.status, notes: r.notes, alertError: r.alert_error,
  createdAt: r.created_at, updatedAt: r.updated_at,
});

const q = async <T>(text: string, params: unknown[] = []) => (await sql.query(text, params)) as T[];
const likeEscape = (v: string) => `%${v.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
// First open sets opened_at; closing keeps it.
const openedAtSql = (n: string) => `CASE WHEN ${n}::text = 'open' THEN COALESCE(opened_at, now()) ELSE opened_at END`;
const APP_SELECT = `SELECT a.*, r.slug AS role_slug FROM job_applications a LEFT JOIN job_roles r ON r.id = a.role_id`;

export const neonCareersStore: CareersStore = {
  async listOpenRoles() {
    return (await q<RoleRow>(`SELECT * FROM job_roles WHERE status = 'open' ORDER BY opened_at DESC, id DESC`)).map(toRole);
  },
  async getOpenRole(slug) {
    const rows = await q<RoleRow>(`SELECT * FROM job_roles WHERE status = 'open' AND slug = $1`, [slug]);
    return rows[0] ? toRole(rows[0]) : null;
  },
  async listRoles(f) {
    const where: string[] = [];
    const params: unknown[] = [];
    if (f.status) { params.push(f.status); where.push(`r.status = $${params.length}`); }
    if (f.search) { params.push(likeEscape(f.search)); where.push(`(r.title ILIKE $${params.length} OR r.slug ILIKE $${params.length})`); }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    return (await q<RoleRow>(
      `SELECT r.*, (SELECT count(*) FROM job_applications a WHERE a.role_id = r.id) AS application_count
       FROM job_roles r ${whereSql} ORDER BY r.updated_at DESC, r.id DESC`, params)).map(toRole);
  },
  async getRole(id) {
    const rows = await q<RoleRow>(`SELECT * FROM job_roles WHERE id = $1`, [id]);
    return rows[0] ? toRole(rows[0]) : null;
  },
  async slugTaken(slug, exceptId) {
    return (await q(`SELECT id FROM job_roles WHERE slug = $1 AND id <> $2`, [slug, exceptId ?? 0])).length > 0;
  },
  async createRole(p, createdBy) {
    const rows = await q<RoleRow>(
      `INSERT INTO job_roles (slug, title, department, location, employment_type, work_mode, summary, description_md,
        description_html, status, opened_at, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::text, CASE WHEN $10::text = 'open' THEN now() END, $11) RETURNING *`,
      [p.slug, p.title, p.department, p.location, p.employmentType, p.workMode, p.summary, p.descriptionMd,
        p.descriptionHtml, p.status, createdBy]);
    return toRole(rows[0] as RoleRow);
  },
  async updateRole(id, p) {
    const rows = await q<RoleRow>(
      `UPDATE job_roles SET slug=$2, title=$3, department=$4, location=$5, employment_type=$6, work_mode=$7, summary=$8,
        description_md=$9, description_html=$10, status=$11::text, opened_at=${openedAtSql('$11')}, updated_at=now()
       WHERE id = $1 RETURNING *`,
      [id, p.slug, p.title, p.department, p.location, p.employmentType, p.workMode, p.summary, p.descriptionMd,
        p.descriptionHtml, p.status]);
    return rows[0] ? toRole(rows[0]) : null;
  },
  async setRoleStatus(id, status) {
    const rows = await q<RoleRow>(
      `UPDATE job_roles SET status=$2::text, opened_at=${openedAtSql('$2')}, updated_at=now() WHERE id=$1 RETURNING *`, [id, status]);
    return rows[0] ? toRole(rows[0]) : null;
  },
  async removeRole(id) {
    return (await q(`DELETE FROM job_roles WHERE id = $1 RETURNING id`, [id])).length > 0;
  },
  async insertApplication(role, a, meta) {
    const rows = await q<{ id: number }>(
      `INSERT INTO job_applications (role_id, role_title, name, email, phone, location, experience, resume_url,
        linkedin_url, portfolio_url, message, ip_hash, user_agent)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING id`,
      [role.id, role.title, a.name, a.email, a.phone, a.location, a.experience, a.resumeUrl, a.linkedinUrl,
        a.portfolioUrl, a.message, hashIp(meta.ip), meta.userAgent.slice(0, 300)]);
    return (rows[0] as { id: number }).id;
  },
  async setAlertError(id, error) {
    await q(`UPDATE job_applications SET alert_error = $2 WHERE id = $1`, [id, error ? error.slice(0, 500) : null]);
  },
  async listApplications(f) {
    const where: string[] = [];
    const params: unknown[] = [];
    if (f.roleId) { params.push(f.roleId); where.push(`a.role_id = $${params.length}`); }
    if (f.status) { params.push(f.status); where.push(`a.status = $${params.length}`); }
    if (f.search) {
      params.push(likeEscape(f.search));
      const p = `$${params.length}`;
      where.push(`(a.name ILIKE ${p} OR a.email ILIKE ${p} OR a.phone ILIKE ${p} OR a.role_title ILIKE ${p})`);
    }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const total = Number((await q<{ n: string }>(`SELECT count(*) AS n FROM job_applications a ${whereSql}`, params))[0]?.n ?? 0);
    const rows = await q<AppRow>(
      `${APP_SELECT} ${whereSql} ORDER BY a.created_at DESC, a.id DESC LIMIT ${f.limit} OFFSET ${(f.page - 1) * f.limit}`, params);
    return { rows: rows.map(toApp), total };
  },
  async updateApplication(id, patch) {
    const rows = await q<{ id: number }>(
      `UPDATE job_applications SET status = COALESCE($2, status),
        notes = CASE WHEN $3::boolean THEN $4 ELSE notes END, updated_at = now()
       WHERE id = $1 RETURNING id`,
      [id, patch.status ?? null, patch.notes !== undefined, patch.notes ?? null]);
    if (!rows[0]) return null;
    const out = await q<AppRow>(`${APP_SELECT} WHERE a.id = $1`, [id]);
    return out[0] ? toApp(out[0]) : null;
  },
  async removeApplication(id) {
    return (await q(`DELETE FROM job_applications WHERE id = $1 RETURNING id`, [id])).length > 0;
  },
  async applicationStats() {
    const status = (await sql.query(`SELECT status, count(*)::int AS n FROM job_applications GROUP BY status`)) as { status: string; n: number }[];
    const roles = (await sql.query(
      `SELECT role_title, count(*)::int AS n FROM job_applications GROUP BY role_title ORDER BY n DESC, role_title LIMIT 10`,
    )) as { role_title: string; n: number }[];
    const byStatus = Object.fromEntries(status.map((r) => [r.status, Number(r.n)]));
    return {
      total: status.reduce((sum, r) => sum + Number(r.n), 0),
      byStatus,
      byRole: roles.map((r) => ({ roleTitle: r.role_title, count: Number(r.n) })),
    };
  },
};
