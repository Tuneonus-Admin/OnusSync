import { z } from 'zod';
import { sql } from '../db';
import { config } from '../config';

// Texts of the emails the API sends. Admins edit them in the dashboard (Settings > Email).
// A key with no row in email_templates uses the default below. Keys and passwords never live here.

export const TEMPLATE_KEYS = ['lead_autoreply', 'lead_alert', 'careers_alert', 'invoice_email'] as const;
export type TemplateKey = (typeof TEMPLATE_KEYS)[number];
export const ALERT_KEYS: readonly TemplateKey[] = ['lead_alert', 'careers_alert'];

interface TemplateMeta { label: string; description: string; placeholders: string[]; subject: string; body: string }

export const TEMPLATE_DEFAULTS: Record<TemplateKey, TemplateMeta> = {
  lead_autoreply: {
    label: 'Contact form: auto-reply',
    description: 'Sent to the visitor right after they submit the contact form.',
    placeholders: ['name', 'email', 'phone', 'service', 'message', 'page'],
    subject: 'We got your message - TuneOnus',
    body: 'Hi {{name}},\n\nThanks for contacting TuneOnus. We received your message and will reply within one business day.\n\nIf it is urgent, just reply to this email.\n\n- Team TuneOnus',
  },
  lead_alert: {
    label: 'Contact form: team alert',
    description: 'Sent to the team inbox for every new lead. Reply goes to the visitor.',
    placeholders: ['id', 'name', 'email', 'phone', 'service', 'found_us', 'message', 'page'],
    subject: 'New lead #{{id}}: {{name}}',
    body: 'New website lead #{{id}}\n\nName: {{name}}\nEmail: {{email}}\nPhone: {{phone}}\nService: {{service}}\nFound us: {{found_us}}\nPage: {{page}}\n\n{{message}}',
  },
  careers_alert: {
    label: 'Careers: team alert',
    description: 'Sent to the team inbox for every job application. Reply goes to the applicant.',
    placeholders: ['id', 'role', 'name', 'email', 'phone', 'location', 'experience', 'resume', 'linkedin', 'portfolio', 'message'],
    subject: 'New application #{{id}}: {{name}} for {{role}}',
    body: 'New job application #{{id}}\n\nRole: {{role}}\nName: {{name}}\nEmail: {{email}}\nPhone: {{phone}}\nLocation: {{location}}\nExperience: {{experience}}\nResume: {{resume}}\nLinkedIn: {{linkedin}}\nPortfolio: {{portfolio}}\n\n{{message}}',
  },
  invoice_email: {
    label: 'Invoice email',
    description: 'Sent to the client when you press Email on an invoice. The PDF is attached.',
    placeholders: ['client', 'number', 'total', 'issue_date', 'due_date', 'company'],
    subject: 'Invoice {{number}} from {{company}}',
    body: 'Hi {{client}},\n\nPlease find invoice {{number}} for {{total}} attached.\nDue date: {{due_date}}\n\nThank you,\n{{company}}',
  },
};

export interface StoredTemplate {
  key: TemplateKey; enabled: boolean; subject: string; body: string; recipients: string;
  updatedBy: string | null; updatedAt: string;
}

export interface ResolvedTemplate {
  key: TemplateKey; enabled: boolean; subject: string; body: string;
  // Alert emails: where they go. Empty list = env default.
  recipients: string[];
}

export interface EmailTemplateStore {
  list(): Promise<StoredTemplate[]>;
  upsert(t: Omit<StoredTemplate, 'updatedAt' | 'updatedBy'>, by: string): Promise<StoredTemplate>;
  remove(key: TemplateKey): Promise<void>;
}

type Row = { key: TemplateKey; enabled: boolean; subject: string; body: string; recipients: string; updated_by: string | null; updated_at: string };
const toStored = (r: Row): StoredTemplate => ({
  key: r.key, enabled: r.enabled, subject: r.subject, body: r.body, recipients: r.recipients,
  updatedBy: r.updated_by, updatedAt: r.updated_at,
});

export const neonEmailTemplateStore: EmailTemplateStore = {
  async list() {
    return ((await sql.query('SELECT * FROM email_templates')) as Row[]).map(toStored);
  },
  async upsert(t, by) {
    const rows = (await sql.query(
      `INSERT INTO email_templates (key, enabled, subject, body, recipients, updated_by) VALUES ($1,$2,$3,$4,$5,$6)
       ON CONFLICT (key) DO UPDATE SET enabled=$2, subject=$3, body=$4, recipients=$5, updated_by=$6, updated_at=now()
       RETURNING *`, [t.key, t.enabled, t.subject, t.body, t.recipients, by])) as Row[];
    return toStored(rows[0] as Row);
  },
  async remove(key) {
    await sql.query('DELETE FROM email_templates WHERE key = $1', [key]);
  },
};

export const splitRecipients = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);

export function resolve(key: TemplateKey, stored?: StoredTemplate): ResolvedTemplate {
  const d = TEMPLATE_DEFAULTS[key];
  if (!stored) return { key, enabled: true, subject: d.subject, body: d.body, recipients: [] };
  return { key, enabled: stored.enabled, subject: stored.subject, body: stored.body, recipients: splitRecipients(stored.recipients) };
}

export interface TemplateSource {
  get(key: TemplateKey): Promise<ResolvedTemplate>;
  invalidate(): void;
}

// Reads templates with a short cache. If the table is missing or the database fails, emails still go with the defaults.
export function createTemplateSource(store: EmailTemplateStore, ttlMs = 30_000): TemplateSource {
  let cache: { at: number; rows: Map<TemplateKey, StoredTemplate> } | null = null;
  return {
    async get(key) {
      if (!cache || Date.now() - cache.at > ttlMs) {
        try {
          cache = { at: Date.now(), rows: new Map((await store.list()).map((r) => [r.key, r])) };
        } catch (e) {
          if ((e as { code?: string })?.code !== '42P01') console.error('Email templates load failed, using defaults:', e);
          return resolve(key);
        }
      }
      return resolve(key, cache.rows.get(key));
    },
    invalidate() { cache = null; },
  };
}

// Where an alert goes: the saved list, or the env default.
export const alertRecipients = (t: ResolvedTemplate, fallback: string) => (t.recipients.length ? t.recipients : [fallback]);

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fill = (text: string, vars: Record<string, string | number | null | undefined>, clean: (v: string) => string) =>
  text.replace(/\{\{\s*([a-z_]+)\s*\}\}/g, (m, name: string) => (name in vars ? clean(String(vars[name] ?? '-')) : m));

// Subject: one line, no header injection. Body: plain text -> escaped HTML paragraphs, links made clickable.
export function renderTemplate(t: { subject: string; body: string }, vars: Record<string, string | number | null | undefined>) {
  const subject = fill(t.subject, vars, (v) => v.replace(/[\r\n]+/g, ' ')).replace(/[\r\n]+/g, ' ').slice(0, 200);
  const text = fill(t.body, vars, (v) => v);
  const html = text.trim().split(/\n{2,}/).map((p) =>
    `<p style="white-space:pre-wrap">${esc(p).replace(/https:\/\/[^\s<]+/g, (u) => `<a href="${u}">${u}</a>`)}</p>`).join('\n');
  return { subject, html, text };
}

const email = z.string().trim().pipe(z.email());
export const templateSchema = z.object({
  enabled: z.boolean(),
  subject: z.string().trim().min(1, 'Please add a subject.').max(200),
  body: z.string().trim().min(1, 'Please add the email text.').max(10_000),
  recipients: z.string().trim().max(1000).default('')
    .refine((v) => splitRecipients(v).length <= 10, 'Up to 10 addresses.')
    .refine((v) => splitRecipients(v).every((a) => email.safeParse(a).success), 'Please enter valid email addresses, separated by commas.'),
});

export const defaultRecipientsFor = (key: TemplateKey) =>
  key === 'lead_alert' ? config.alertTo : key === 'careers_alert' ? config.careersAlertTo : '';
