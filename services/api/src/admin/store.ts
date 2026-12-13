import { sql } from '../db';
import { config } from '../config';

// Lead status codes (same as the dashboard): 0 Cancelled, 1 New, 2 Contacted, 3 Converted
export const STATUS_LABELS: Record<number, string> = { 0: 'Cancelled', 1: 'New', 2: 'Contacted', 3: 'Converted Lead' };

export interface LeadFilters {
  page: number; limit: number; status?: number; source?: string; pagePath?: string;
  searchTerm?: string; sortBy: 'newest' | 'oldest';
}
export interface StatusEntryInput {
  status: number; changedBy: string; assignedTo: string | null; note: string | null; followUpDate: string | null;
}
export interface HistoryPatch { note?: string | null; assignedTo?: string | null; followUpDate?: string | null }

type LeadRow = {
  id: number; name: string; email: string; phone_country_code: string; phone: string; message: string;
  source: string | null; page_path: string | null; service: string | null; found_us: string | null; status: number; assigned_to: string | null;
  next_follow_up_at: string | null; alert_status: string; autoreply_status: string; created_at: string;
};
type HistoryRow = {
  id: number; lead_id: number; status: number; changed_by: string; assigned_to: string | null;
  note: string | null; follow_up_at: string | null; changed_at: string;
};

// service and found_us read through to_jsonb so the list still works before migration 005.
const leadCols = `id, name, email, phone_country_code, phone, message, source, page_path,
  to_jsonb(leads) ->> 'service' AS service, to_jsonb(leads) ->> 'found_us' AS found_us, status, assigned_to,
  next_follow_up_at, alert_status, autoreply_status, created_at`;

const toLead = (r: LeadRow) => ({
  id: r.id, name: r.name, email: r.email, countryCode: r.phone_country_code, phone: r.phone,
  mobile: `${r.phone_country_code} ${r.phone}`, message: r.message, source: r.source, pagePath: r.page_path, service: r.service, foundUs: r.found_us,
  status: r.status, assignedTo: r.assigned_to, nextFollowUpAt: r.next_follow_up_at,
  alertStatus: r.alert_status, autoreplyStatus: r.autoreply_status, createdAt: r.created_at,
});
const toHistory = (r: HistoryRow) => ({
  id: r.id, leadId: r.lead_id, status: r.status, changedBy: r.changed_by, assignedTo: r.assigned_to,
  note: r.note, followUpDate: r.follow_up_at, changedAt: r.changed_at,
});

const likeEscape = (v: string) => `%${v.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;

// Latest history entry decides the lead's status, assignee and next follow-up.
const recomputeSql = `
  UPDATE leads l SET
    status = COALESCE((SELECT h.status FROM lead_status_history h WHERE h.lead_id = l.id
      ORDER BY h.changed_at DESC, h.id DESC LIMIT 1), 1),
    assigned_to = (SELECT h.assigned_to FROM lead_status_history h WHERE h.lead_id = l.id AND h.assigned_to IS NOT NULL
      ORDER BY h.changed_at DESC, h.id DESC LIMIT 1),
    next_follow_up_at = (SELECT h.follow_up_at FROM lead_status_history h WHERE h.lead_id = l.id AND h.follow_up_at IS NOT NULL
      ORDER BY h.changed_at DESC, h.id DESC LIMIT 1),
    updated_at = now()
  WHERE l.id = $1`;

export const leadAdminStore = {
  async list(f: LeadFilters) {
    const where: string[] = [];
    const params: unknown[] = [];
    const add = (clause: (n: string) => string, value: unknown) => {
      params.push(value);
      where.push(clause(`$${params.length}`));
    };
    if (f.status !== undefined) add((n) => `status = ${n}`, f.status);
    if (f.source) add((n) => `source = ${n}`, f.source);
    if (f.pagePath) add((n) => `page_path ILIKE ${n}`, likeEscape(f.pagePath));
    if (f.searchTerm) {
      add((n) => `(name ILIKE ${n} OR email ILIKE ${n} OR phone ILIKE ${n} OR message ILIKE ${n})`, likeEscape(f.searchTerm));
    }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const order = f.sortBy === 'oldest' ? 'ASC' : 'DESC';
    const offset = (f.page - 1) * f.limit;

    const [rows, count] = await Promise.all([
      sql.query(`SELECT ${leadCols} FROM leads ${whereSql} ORDER BY created_at ${order}, id ${order}
        LIMIT ${f.limit} OFFSET ${offset}`, params) as unknown as Promise<LeadRow[]>,
      sql.query(`SELECT count(*)::int AS total FROM leads ${whereSql}`, params) as unknown as Promise<{ total: number }[]>,
    ]);
    const total = count[0]?.total ?? 0;
    const pages = Math.max(1, Math.ceil(total / f.limit));
    return {
      leads: rows.map(toLead),
      pagination: { page: f.page, limit: f.limit, total, pages, hasNext: f.page < pages, hasPrev: f.page > 1 },
    };
  },

  async get(id: number) {
    const rows = (await sql.query(`SELECT ${leadCols} FROM leads WHERE id = $1`, [id])) as LeadRow[];
    return rows[0] ? toLead(rows[0]) : null;
  },

  async addStatus(id: number, e: StatusEntryInput) {
    await sql.transaction([
      sql.query(`INSERT INTO lead_status_history (lead_id, status, changed_by, assigned_to, note, follow_up_at)
        VALUES ($1, $2, $3, $4, $5, $6)`, [id, e.status, e.changedBy, e.assignedTo, e.note, e.followUpDate]),
      sql.query(recomputeSql, [id]),
    ]);
    return this.get(id);
  },

  async history(leadId: number) {
    const rows = (await sql.query(`SELECT * FROM lead_status_history WHERE lead_id = $1
      ORDER BY changed_at DESC, id DESC`, [leadId])) as HistoryRow[];
    return rows.map(toHistory);
  },

  async updateHistory(leadId: number, historyId: number, p: HistoryPatch) {
    const sets: string[] = [];
    const params: unknown[] = [leadId, historyId];
    const set = (col: string, v: unknown) => { params.push(v); sets.push(`${col} = $${params.length}`); };
    if (p.note !== undefined) set('note', p.note);
    if (p.assignedTo !== undefined) set('assigned_to', p.assignedTo);
    if (p.followUpDate !== undefined) set('follow_up_at', p.followUpDate);
    if (!sets.length) {
      const rows = (await sql.query('SELECT * FROM lead_status_history WHERE lead_id = $1 AND id = $2', params)) as HistoryRow[];
      return rows[0] ? toHistory(rows[0]) : null;
    }
    const [rows] = (await sql.transaction([
      sql.query(`UPDATE lead_status_history SET ${sets.join(', ')} WHERE lead_id = $1 AND id = $2 RETURNING *`, params),
      sql.query(recomputeSql, [leadId]),
    ])) as [HistoryRow[], unknown];
    return rows[0] ? toHistory(rows[0]) : null;
  },

  async deleteHistory(leadId: number, historyId: number) {
    const [rows] = (await sql.transaction([
      sql.query('DELETE FROM lead_status_history WHERE lead_id = $1 AND id = $2 RETURNING id', [leadId, historyId]),
      sql.query(recomputeSql, [leadId]),
    ])) as [{ id: number }[], unknown];
    return rows.length > 0;
  },

  async stats() {
    const rows = (await sql.query(`SELECT count(*)::int AS total,
      count(*) FILTER (WHERE status = 1)::int AS new,
      count(*) FILTER (WHERE status = 2)::int AS contacted,
      count(*) FILTER (WHERE status = 3)::int AS converted,
      count(*) FILTER (WHERE status = 0)::int AS cancelled
      FROM leads`)) as { total: number; new: number; contacted: number; converted: number; cancelled: number }[];
    const s = rows[0] ?? { total: 0, new: 0, contacted: 0, converted: 0, cancelled: 0 };
    const pct = (n: number) => (s.total > 0 ? Number(((n / s.total) * 100).toFixed(1)) : 0);
    return { ...s, responseRate: pct(s.contacted + s.converted), conversionRate: pct(s.converted) };
  },

  async charts() {
    const [byStatus, bySource, byPage, byAlert] = (await Promise.all([
      sql.query('SELECT status AS key, count(*)::int AS count FROM leads GROUP BY status ORDER BY status'),
      sql.query(`SELECT COALESCE(source, 'unknown') AS key, count(*)::int AS count FROM leads GROUP BY 1 ORDER BY 2 DESC LIMIT 10`),
      sql.query(`SELECT COALESCE(page_path, '/') AS key, count(*)::int AS count FROM leads GROUP BY 1 ORDER BY 2 DESC LIMIT 10`),
      sql.query('SELECT alert_status AS key, count(*)::int AS count FROM leads GROUP BY 1 ORDER BY 2 DESC'),
    ])) as { key: string | number; count: number }[][];
    const words = (v: string) => v.replace(/[-_]/g, ' ').toUpperCase();
    return {
      statusDistribution: byStatus!.map((d) => ({ name: STATUS_LABELS[Number(d.key)] ?? 'Unknown', value: d.count })),
      sourceBreakdown: bySource!.map((d) => ({ name: words(String(d.key)), count: d.count })),
      pageBreakdown: byPage!.map((d) => ({ name: String(d.key), count: d.count })),
      emailAlerts: byAlert!.map((d) => ({ name: words(String(d.key)), value: d.count })),
    };
  },

  async trend(range: '7days' | '30days' | 'yearly') {
    const tz = config.dashboardTimeZone;
    if (range === 'yearly') {
      const rows = (await sql.query(`
        SELECT to_char(m, 'YYYY-MM') AS full_date, to_char(m, 'Mon YY') AS day, COALESCE(c.count, 0)::int AS submissions
        FROM generate_series(date_trunc('month', now() AT TIME ZONE $1) - interval '11 months',
          date_trunc('month', now() AT TIME ZONE $1), interval '1 month') AS m
        LEFT JOIN (SELECT date_trunc('month', created_at AT TIME ZONE $1) AS month, count(*) AS count
          FROM leads GROUP BY 1) c ON c.month = m
        ORDER BY m`, [tz])) as { full_date: string; day: string; submissions: number }[];
      return rows.map((r) => ({ day: r.day, fullDate: r.full_date, submissions: r.submissions }));
    }
    const days = range === '30days' ? 30 : 7;
    const rows = (await sql.query(`
      SELECT to_char(d, 'YYYY-MM-DD') AS full_date, to_char(d, 'Mon DD') AS day, COALESCE(c.count, 0)::int AS submissions
      FROM generate_series((now() AT TIME ZONE $1)::date - ($2::int - 1), (now() AT TIME ZONE $1)::date, interval '1 day') AS d
      LEFT JOIN (SELECT (created_at AT TIME ZONE $1)::date AS day, count(*) AS count FROM leads
        WHERE created_at >= now() - ($2::int || ' days')::interval GROUP BY 1) c ON c.day = d::date
      ORDER BY d`, [tz, days])) as { full_date: string; day: string; submissions: number }[];
    return rows.map((r) => ({ day: r.day, fullDate: r.full_date, submissions: r.submissions }));
  },
};

export type LeadAdminStore = typeof leadAdminStore;
