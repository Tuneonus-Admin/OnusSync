import { Router, type NextFunction, type Request, type Response } from 'express';
import { config } from '../config';
import { currentAdmin, requireAuth } from '../auth/middleware';
import { fieldErrors } from '../careers/schema';
import {
  ALERT_KEYS, TEMPLATE_DEFAULTS, TEMPLATE_KEYS, defaultRecipientsFor, resolve, templateSchema,
  type EmailTemplateStore, type StoredTemplate, type TemplateKey, type TemplateSource,
} from './emailTemplates';
import { COMPANY_DEFAULTS, companySchema, type CompanyStore } from './company';

type Handler = (req: Request, res: Response) => Promise<unknown>;
const ah = (fn: Handler) => (req: Request, res: Response, next: NextFunction) => { fn(req, res).catch(next); };
// Before migrations/004 runs: show defaults, not an error.
const missingTable = (e: unknown) => (e as { code?: string })?.code === '42P01';
const isKey = (k: unknown): k is TemplateKey => (TEMPLATE_KEYS as readonly unknown[]).includes(k);

export function createAdminSettingsRouter(deps: { templates: EmailTemplateStore; source: TemplateSource; company: CompanyStore }) {
  const router = Router();
  router.use(requireAuth());

  const view = (key: TemplateKey, stored?: StoredTemplate) => {
    const meta = TEMPLATE_DEFAULTS[key];
    const r = resolve(key, stored);
    return {
      key, label: meta.label, description: meta.description, placeholders: meta.placeholders,
      isAlert: ALERT_KEYS.includes(key), defaultRecipients: defaultRecipientsFor(key),
      enabled: r.enabled, subject: r.subject, body: r.body, recipients: stored?.recipients ?? '',
      isDefault: !stored, updatedAt: stored?.updatedAt ?? null, updatedBy: stored?.updatedBy ?? null,
    };
  };

  router.get('/email', ah(async (_req, res) => {
    let rows: StoredTemplate[] = [];
    let migrated = true;
    try {
      rows = await deps.templates.list();
    } catch (e) {
      if (!missingTable(e)) throw e;
      migrated = false;
    }
    const byKey = new Map(rows.map((r) => [r.key, r]));
    res.json({
      success: true,
      data: {
        templates: TEMPLATE_KEYS.map((k) => view(k, byKey.get(k))),
        from: config.mailFrom, emailConfigured: !!config.resendApiKey, migrated,
      },
    });
  }));

  router.put('/email/:key', ah(async (req, res) => {
    const key = req.params.key;
    if (!isKey(key)) return res.status(404).json({ success: false, message: 'Unknown email' });
    const parsed = templateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Please check the highlighted fields.', fields: fieldErrors(parsed.error) });
    }
    const b = parsed.data;
    const saved = await deps.templates.upsert(
      { key, enabled: b.enabled, subject: b.subject, body: b.body, recipients: ALERT_KEYS.includes(key) ? b.recipients : '' },
      currentAdmin(res).name);
    deps.source.invalidate();
    res.json({ success: true, data: view(key, saved) });
  }));

  // Back to the built-in text.
  router.delete('/email/:key', ah(async (req, res) => {
    const key = req.params.key;
    if (!isKey(key)) return res.status(404).json({ success: false, message: 'Unknown email' });
    await deps.templates.remove(key);
    deps.source.invalidate();
    res.json({ success: true, data: view(key) });
  }));

  router.get('/company', ah(async (_req, res) => {
    try {
      res.json({ success: true, data: await deps.company.get() });
    } catch (e) {
      if (!missingTable(e)) throw e;
      res.json({ success: true, data: COMPANY_DEFAULTS });
    }
  }));

  router.put('/company', ah(async (req, res) => {
    const parsed = companySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Please check the highlighted fields.', fields: fieldErrors(parsed.error) });
    }
    res.json({ success: true, data: await deps.company.save(parsed.data) });
  }));

  return router;
}
