import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { createApp } from '../app';
import { config } from '../config';
import { signAccess } from '../auth/jwt';
import type { AdminStore } from '../auth/store';
import type { LeadAdminStore } from '../admin/store';
import { COMPANY_DEFAULTS, type CompanySettings, type CompanyStore } from '../settings/company';
import { createTemplateSource, renderTemplate, type EmailTemplateStore, type StoredTemplate } from '../settings/emailTemplates';
import { computeTotals, financialYear } from './schema';
import { summarizeInvoices, type Invoice, type InvoiceStore } from './store';
import type { LeadInput } from '../leads/schema';
import { createResendMailer } from '../leads/email';

config.jwt.accessSecret = 'test-access-secret';
config.jwt.refreshSecret = 'test-refresh-secret';

function memory() {
  const invoices: Invoice[] = [];
  const counters = new Map<string, number>();
  const templates = new Map<string, StoredTemplate>();
  let co: CompanySettings = { ...COMPANY_DEFAULTS };
  let id = 1;
  const now = () => new Date().toISOString();
  const invoiceStore: InvoiceStore = {
    async stats() { return summarizeInvoices(invoices.map((x) => ({ currency: x.currency, status: x.status, n: 1, amount: String(x.total) }))); },
    async nextNumber(fy) { counters.set(fy, (counters.get(fy) ?? 0) + 1); return counters.get(fy) as number; },
    async create(number, d, status, createdBy) {
      const inv: Invoice = { ...d, id: id++, number, status, createdBy, createdAt: now(), updatedAt: now(),
        sentAt: status === 'draft' ? null : now(), paidAt: status === 'paid' ? now() : null };
      invoices.push(inv);
      return inv;
    },
    async update(i, d, status) { const inv = invoices.find((x) => x.id === i); if (!inv) return null; Object.assign(inv, d, { status }); return inv; },
    async setStatus(i, status) { const inv = invoices.find((x) => x.id === i); if (!inv) return null; inv.status = status; return inv; },
    async get(i) { return invoices.find((x) => x.id === i) ?? null; },
    async list() { return { rows: invoices, total: invoices.length }; },
    async remove(i) { const n = invoices.findIndex((x) => x.id === i); if (n < 0) return false; invoices.splice(n, 1); return true; },
  };
  const templateStore: EmailTemplateStore = {
    async list() { return [...templates.values()]; },
    async upsert(t, by) { const s = { ...t, updatedBy: by, updatedAt: now() }; templates.set(t.key, s); return s; },
    async remove(key) { templates.delete(key); },
  };
  const companyStore: CompanyStore = { async get() { return co; }, async save(c) { co = c; return c; } };
  return { invoiceStore, templateStore, companyStore };
}

function setup() {
  const m = memory();
  const sent: { to: string; subject: string; html: string; pdf: Buffer }[] = [];
  const source = createTemplateSource(m.templateStore, 0);
  const server = createApp({
    store: { async insert() { return 1; }, async setEmailStatus() {} },
    mailer: { async sendAlert() {}, async sendAutoReply() {} },
    admin: { users: {} as AdminStore, leads: {} as LeadAdminStore },
    settings: { templates: m.templateStore, source, company: m.companyStore },
    invoices: { store: m.invoiceStore, mailer: { async send(x) { sent.push(x); } } },
  }).listen(0);
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/admin`;
  const token = signAccess({ sub: '1', email: 'admin@example.com', name: 'Admin', role: 'admin' });
  const call = (path: string, init: { method?: string; body?: unknown; auth?: boolean } = {}) =>
    fetch(`${base}${path}`, {
      method: init.method ?? 'GET',
      headers: { 'content-type': 'application/json', ...(init.auth === false ? {} : { authorization: `Bearer ${token}` }) },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
  after(() => server.close());
  return { call, sent, source, close: () => server.close() };
}

const invoice = {
  issueDate: '2026-12-12', dueDate: '2026-12-26', clientName: 'Test Client', clientEmail: 'client@example.com',
  currency: 'INR', taxLabel: 'CGST + SGST', taxPercent: 18, discountType: 'percent', discountValue: 10,
  items: [{ description: 'Website design', quantity: 1, rate: 50000 }, { description: 'Hosting', details: '12 months', quantity: 12, rate: 999.99 }],
};

test('totals are worked out in whole paise', () => {
  const t = computeTotals({ items: [{ description: 'x', details: '', quantity: 3, rate: 0.1 }], taxPercent: 18, discountType: 'amount', discountValue: 0 });
  assert.deepEqual(t, { subtotal: 0.3, discountAmount: 0, taxAmount: 0.05, total: 0.35 });
  const big = computeTotals({ items: [{ description: 'x', details: '', quantity: 1, rate: 100 }], taxPercent: 0, discountType: 'amount', discountValue: 500 });
  assert.equal(big.total, 0); // discount never goes below zero
});

test('financial year runs April to March', () => {
  assert.equal(financialYear('2026-12-12'), '2026-27');
  assert.equal(financialYear('2027-03-31'), '2026-27');
  assert.equal(financialYear('2027-04-01'), '2027-28');
});

test('invoice routes need a token', async () => {
  const t = setup();
  assert.equal((await t.call('/invoices', { auth: false })).status, 401);
  assert.equal((await t.call('/settings/email', { auth: false })).status, 401);
  t.close();
});

test('create, number, pdf, email and delete rules', async () => {
  const t = setup();
  const res = await t.call('/invoices', { method: 'POST', body: invoice });
  assert.equal(res.status, 201);
  const { data } = await res.json() as { data: Invoice };
  assert.equal(data.number, 'INV/2026-27/0001');
  assert.equal(data.subtotal, 61999.88);
  assert.equal(data.discountAmount, 6199.99);
  assert.equal(data.taxAmount, 10043.98);
  assert.equal(data.total, 65843.87);

  const second = await (await t.call('/invoices', { method: 'POST', body: invoice })).json() as { data: Invoice };
  assert.equal(second.data.number, 'INV/2026-27/0002');

  const bad = await t.call('/invoices', { method: 'POST', body: { ...invoice, items: [], dueDate: '2026-01-01' } });
  assert.equal(bad.status, 400);
  const errs = await bad.json() as { fields: Record<string, string> };
  assert.ok(errs.fields.items && errs.fields.dueDate);

  const pdf = await t.call(`/invoices/${data.id}/pdf`);
  assert.equal(pdf.headers.get('content-type'), 'application/pdf');
  assert.equal(Buffer.from(await pdf.arrayBuffer()).subarray(0, 5).toString(), '%PDF-');

  const mail = await t.call(`/invoices/${data.id}/email`, { method: 'POST' });
  assert.equal(mail.status, 200);
  assert.equal((await mail.json() as { data: Invoice }).data.status, 'sent');
  assert.equal(t.sent[0]?.to, 'client@example.com');

  const stats = await (await t.call('/invoices/stats')).json() as { data: { count: number; byStatus: Record<string, number>; byCurrency: { total: string }[] } };
  assert.equal(stats.data.count, 2);
  assert.equal(stats.data.byStatus.sent, 1);
  assert.equal(stats.data.byCurrency[0]?.total, '65843.87');
  assert.equal(t.sent[0]?.subject, 'Invoice INV/2026-27/0001 from TuneOnus');
  assert.match(t.sent[0]?.html ?? '', /INR 65,843\.87/);

  assert.equal((await t.call(`/invoices/${data.id}`, { method: 'DELETE' })).status, 409);
  assert.equal((await t.call(`/invoices/${second.data.id}`, { method: 'DELETE' })).status, 200);
  t.close();
});

test('email settings: edit, turn off, reset', async () => {
  const t = setup();
  const list = await (await t.call('/settings/email')).json() as { data: { templates: { key: string; isDefault: boolean }[] } };
  assert.equal(list.data.templates.length, 4);
  assert.ok(list.data.templates.every((x) => x.isDefault));

  const bad = await t.call('/settings/email/lead_alert', { method: 'PUT', body: { enabled: true, subject: 'x', body: 'y', recipients: 'nope' } });
  assert.equal(bad.status, 400);
  const ok = await t.call('/settings/email/lead_alert', {
    method: 'PUT', body: { enabled: false, subject: 'Lead {{name}}', body: 'Hi', recipients: 'a@example.com, b@example.com' },
  });
  assert.equal(ok.status, 200);
  const alert = await t.source.get('lead_alert');
  assert.equal(alert.enabled, false);
  assert.deepEqual(alert.recipients, ['a@example.com', 'b@example.com']);

  // A turned-off email is not sent.
  const mailer = createResendMailer(t.source);
  assert.equal(await mailer.sendAlert({ name: 'A' } as LeadInput, 1), 'off');

  assert.equal((await t.call('/settings/email/lead_alert', { method: 'DELETE' })).status, 200);
  assert.equal((await t.source.get('lead_alert')).enabled, true);
  assert.equal((await t.call('/settings/email/unknown', { method: 'PUT', body: {} })).status, 404);
  t.close();
});

test('templates escape values and keep subjects on one line', () => {
  const r = renderTemplate({ subject: 'Hi {{name}}', body: 'From {{name}}\n\nSee https://example.com/x' },
    { name: '<b>Eve</b>\r\nBcc: x@example.com' });
  assert.equal(r.subject.includes('\n'), false);
  assert.match(r.html, /&lt;b&gt;Eve&lt;\/b&gt;/);
  assert.match(r.html, /<a href="https:\/\/example.com\/x">/);
});
