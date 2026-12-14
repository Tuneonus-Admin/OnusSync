import { sql } from '../db';
import type { Currency } from '../settings/company';
import type { InvoiceBody, InvoiceItem, InvoiceStatus } from './schema';

export interface InvoiceData extends Omit<InvoiceBody, 'status'> {
  subtotal: number; discountAmount: number; taxAmount: number; total: number;
}

export interface Invoice extends InvoiceData {
  id: number; number: string; status: InvoiceStatus; sentAt: string | null; paidAt: string | null;
  createdBy: string | null; createdAt: string; updatedAt: string;
}

export interface InvoiceFilters { page: number; limit: number; status?: InvoiceStatus; search?: string }

/** Invoice count and money per currency, for the admin summary row. Amounts are strings to keep paise exact. */
export interface InvoiceStats {
  count: number;
  byStatus: Record<InvoiceStatus, number>;
  byCurrency: { currency: string; total: string; paid: string }[];
}

export interface InvoiceStore {
  stats(): Promise<InvoiceStats>;
  nextNumber(fy: string): Promise<number>;
  create(number: string, d: InvoiceData, status: InvoiceStatus, createdBy: string): Promise<Invoice>;
  update(id: number, d: InvoiceData, status: InvoiceStatus): Promise<Invoice | null>;
  setStatus(id: number, status: InvoiceStatus): Promise<Invoice | null>;
  get(id: number): Promise<Invoice | null>;
  list(f: InvoiceFilters): Promise<{ rows: Invoice[]; total: number }>;
  remove(id: number): Promise<boolean>;
}

type Row = {
  id: number; number: string; issue_date: string | Date; due_date: string | Date | null; client_name: string;
  client_business: string | null; client_email: string | null; client_phone: string | null; client_address: string | null;
  client_gstin: string | null; currency: Currency; items: InvoiceItem[]; tax_label: string; tax_percent: string;
  discount_type: 'amount' | 'percent'; discount_value: string; subtotal: string; discount_amount: string; tax_amount: string;
  total: string; notes: string | null; status: InvoiceStatus; sent_at: string | null; paid_at: string | null;
  created_by: string | null; created_at: string; updated_at: string;
};

// DATE columns may come back as Date objects; keep plain YYYY-MM-DD.
const day = (v: string | Date | null) => (v == null ? null : typeof v === 'string' ? v.slice(0, 10)
  : `${v.getFullYear()}-${String(v.getMonth() + 1).padStart(2, '0')}-${String(v.getDate()).padStart(2, '0')}`);

const toInvoice = (r: Row): Invoice => ({
  id: r.id, number: r.number, issueDate: day(r.issue_date) as string, dueDate: day(r.due_date), clientName: r.client_name,
  clientBusiness: r.client_business, clientEmail: r.client_email, clientPhone: r.client_phone, clientAddress: r.client_address,
  clientGstin: r.client_gstin, currency: r.currency, items: r.items, taxLabel: r.tax_label, taxPercent: Number(r.tax_percent),
  discountType: r.discount_type, discountValue: Number(r.discount_value), subtotal: Number(r.subtotal),
  discountAmount: Number(r.discount_amount), taxAmount: Number(r.tax_amount), total: Number(r.total), notes: r.notes,
  status: r.status, sentAt: r.sent_at, paidAt: r.paid_at, createdBy: r.created_by, createdAt: r.created_at, updatedAt: r.updated_at,
});

const q = async <T>(text: string, params: unknown[] = []) => (await sql.query(text, params)) as T[];
const likeEscape = (v: string) => `%${v.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
const params = (d: InvoiceData) => [d.issueDate, d.dueDate, d.clientName, d.clientBusiness, d.clientEmail, d.clientPhone,
  d.clientAddress, d.clientGstin, d.currency, JSON.stringify(d.items), d.taxLabel, d.taxPercent, d.discountType,
  d.discountValue, d.subtotal, d.discountAmount, d.taxAmount, d.total, d.notes];
// sent_at / paid_at are set the first time an invoice reaches that status.
const stampSql = (s: string) =>
  `sent_at = CASE WHEN ${s}::text IN ('sent','paid') THEN COALESCE(sent_at, now()) ELSE sent_at END,
   paid_at = CASE WHEN ${s}::text = 'paid' THEN COALESCE(paid_at, now()) WHEN ${s}::text <> 'paid' THEN NULL ELSE paid_at END`;

export const neonInvoiceStore: InvoiceStore = {
  async nextNumber(fy) {
    const rows = await q<{ last_number: number }>(
      `INSERT INTO invoice_counters (fy, last_number) VALUES ($1, 1)
       ON CONFLICT (fy) DO UPDATE SET last_number = invoice_counters.last_number + 1 RETURNING last_number`, [fy]);
    return Number(rows[0]?.last_number);
  },
  async create(number, d, status, createdBy) {
    const rows = await q<Row>(
      `INSERT INTO invoices (number, issue_date, due_date, client_name, client_business, client_email, client_phone,
        client_address, client_gstin, currency, items, tax_label, tax_percent, discount_type, discount_value, subtotal,
        discount_amount, tax_amount, total, notes, status, created_by, sent_at, paid_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21::text,$22,
        CASE WHEN $21::text IN ('sent','paid') THEN now() END, CASE WHEN $21::text = 'paid' THEN now() END)
       RETURNING *`, [number, ...params(d), status, createdBy]);
    return toInvoice(rows[0] as Row);
  },
  async update(id, d, status) {
    const rows = await q<Row>(
      `UPDATE invoices SET issue_date=$2, due_date=$3, client_name=$4, client_business=$5, client_email=$6, client_phone=$7,
        client_address=$8, client_gstin=$9, currency=$10, items=$11::jsonb, tax_label=$12, tax_percent=$13, discount_type=$14,
        discount_value=$15, subtotal=$16, discount_amount=$17, tax_amount=$18, total=$19, notes=$20, status=$21::text,
        ${stampSql('$21')}, updated_at=now()
       WHERE id = $1 RETURNING *`, [id, ...params(d), status]);
    return rows[0] ? toInvoice(rows[0]) : null;
  },
  async setStatus(id, status) {
    const rows = await q<Row>(`UPDATE invoices SET status=$2::text, ${stampSql('$2')}, updated_at=now() WHERE id=$1 RETURNING *`, [id, status]);
    return rows[0] ? toInvoice(rows[0]) : null;
  },
  async get(id) {
    const rows = await q<Row>('SELECT * FROM invoices WHERE id = $1', [id]);
    return rows[0] ? toInvoice(rows[0]) : null;
  },
  async list(f) {
    const where: string[] = [];
    const p: unknown[] = [];
    if (f.status) { p.push(f.status); where.push(`status = $${p.length}`); }
    if (f.search) {
      p.push(likeEscape(f.search));
      where.push(`(number ILIKE $${p.length} OR client_name ILIKE $${p.length} OR client_business ILIKE $${p.length} OR client_email ILIKE $${p.length})`);
    }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const total = Number((await q<{ n: string }>(`SELECT count(*) AS n FROM invoices ${whereSql}`, p))[0]?.n ?? 0);
    const rows = await q<Row>(
      `SELECT * FROM invoices ${whereSql} ORDER BY issue_date DESC, id DESC LIMIT ${f.limit} OFFSET ${(f.page - 1) * f.limit}`, p);
    return { rows: rows.map(toInvoice), total };
  },
  async remove(id) {
    return (await q(`DELETE FROM invoices WHERE id = $1 RETURNING id`, [id])).length > 0;
  },
  async stats() {
    const rows = (await sql.query(
      `SELECT currency, status, count(*)::int AS n, sum(total)::text AS amount FROM invoices GROUP BY currency, status`,
    )) as { currency: string; status: InvoiceStatus; n: number; amount: string }[];
    return summarizeInvoices(rows);
  },
};

export function summarizeInvoices(rows: { currency: string; status: InvoiceStatus; n: number; amount: string }[]): InvoiceStats {
  const byStatus: Record<InvoiceStatus, number> = { draft: 0, sent: 0, paid: 0 };
  const money = new Map<string, { total: number; paid: number }>();
  for (const r of rows) {
    byStatus[r.status] = (byStatus[r.status] ?? 0) + Number(r.n);
    if (r.status === 'draft') continue; // Drafts are not billed yet.
    const m = money.get(r.currency) ?? { total: 0, paid: 0 };
    const paise = Math.round(Number(r.amount) * 100);
    m.total += paise;
    if (r.status === 'paid') m.paid += paise;
    money.set(r.currency, m);
  }
  return {
    count: byStatus.draft + byStatus.sent + byStatus.paid,
    byStatus,
    byCurrency: [...money].map(([currency, m]) => ({ currency, total: (m.total / 100).toFixed(2), paid: (m.paid / 100).toFixed(2) })),
  };
}
