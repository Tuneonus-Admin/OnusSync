import { Router, type NextFunction, type Request, type Response } from 'express';
import { currentAdmin, requireAuth } from '../auth/middleware';
import { fieldErrors } from '../careers/schema';
import { COMPANY_DEFAULTS, type CompanyStore } from '../settings/company';
import { renderTemplate, type TemplateSource } from '../settings/emailTemplates';
import type { InvoiceMailer } from './email';
import { formatDay, formatMoney, invoiceFileName, renderInvoicePdf } from './pdf';
import { INVOICE_STATUSES, computeTotals, financialYear, invoiceNumber, invoiceSchema, type InvoiceStatus } from './schema';
import type { InvoiceData, InvoiceStore } from './store';

type Handler = (req: Request, res: Response) => Promise<unknown>;
const ah = (fn: Handler) => (req: Request, res: Response, next: NextFunction) => { fn(req, res).catch(next); };
const idParam = (v: unknown) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
};
const missingTable = (e: unknown) => (e as { code?: string })?.code === '42P01';
const isStatus = (s: unknown): s is InvoiceStatus => (INVOICE_STATUSES as readonly unknown[]).includes(s);

export function createAdminInvoicesRouter(deps: {
  store: InvoiceStore; company: CompanyStore; templates: TemplateSource; mailer: InvoiceMailer;
}) {
  const router = Router();
  router.use(requireAuth());

  const company = () => deps.company.get().catch((e) => {
    if (missingTable(e)) return COMPANY_DEFAULTS;
    throw e;
  });

  function parse(req: Request, res: Response): { data: InvoiceData; status: InvoiceStatus } | null {
    const parsed = invoiceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: 'Please check the highlighted fields.', fields: fieldErrors(parsed.error) });
      return null;
    }
    const { status, ...body } = parsed.data;
    return { data: { ...body, ...computeTotals(body) }, status };
  }

  router.get('/', ah(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 20));
    const status = isStatus(req.query.status) ? req.query.status : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';
    let result: Awaited<ReturnType<InvoiceStore['list']>> = { rows: [], total: 0 };
    try {
      result = await deps.store.list({ page, limit, status, search: search || undefined });
    } catch (e) {
      if (!missingTable(e)) throw e;
    }
    const pages = Math.max(1, Math.ceil(result.total / limit));
    res.json({
      success: true, data: result.rows,
      pagination: { page, limit, total: result.total, pages, hasPrev: page > 1, hasNext: page < pages },
    });
  }));

  router.get('/stats', ah(async (_req, res) => {
    try {
      res.json({ success: true, data: await deps.store.stats() });
    } catch (e) {
      if (!missingTable(e)) throw e;
      res.json({ success: true, data: { count: 0, byStatus: { draft: 0, sent: 0, paid: 0 }, byCurrency: [] } });
    }
  }));

  router.get('/:id', ah(async (req, res) => {
    const id = idParam(req.params.id);
    const inv = id ? await deps.store.get(id) : null;
    if (!inv) return res.status(404).json({ success: false, message: 'Invoice not found' });
    res.json({ success: true, data: inv });
  }));

  router.post('/', ah(async (req, res) => {
    const input = parse(req, res);
    if (!input) return;
    const co = await company();
    const fy = financialYear(input.data.issueDate);
    const number = invoiceNumber(co.invoicePrefix, fy, await deps.store.nextNumber(fy));
    const inv = await deps.store.create(number, input.data, input.status, currentAdmin(res).name);
    res.status(201).json({ success: true, data: inv });
  }));

  router.put('/:id', ah(async (req, res) => {
    const id = idParam(req.params.id);
    if (!id) return res.status(404).json({ success: false, message: 'Invoice not found' });
    const input = parse(req, res);
    if (!input) return;
    const inv = await deps.store.update(id, input.data, input.status);
    if (!inv) return res.status(404).json({ success: false, message: 'Invoice not found' });
    res.json({ success: true, data: inv });
  }));

  router.patch('/:id/status', ah(async (req, res) => {
    const id = idParam(req.params.id);
    const status = req.body?.status;
    if (!id || !isStatus(status)) return res.status(400).json({ success: false, message: 'Invalid status' });
    const inv = await deps.store.setStatus(id, status);
    if (!inv) return res.status(404).json({ success: false, message: 'Invoice not found' });
    res.json({ success: true, data: inv });
  }));

  // Only drafts can be deleted, so sent invoice numbers never disappear from the records.
  router.delete('/:id', ah(async (req, res) => {
    const id = idParam(req.params.id);
    const inv = id ? await deps.store.get(id) : null;
    if (!id || !inv) return res.status(404).json({ success: false, message: 'Invoice not found' });
    if (inv.status !== 'draft') {
      return res.status(409).json({ success: false, message: 'Only draft invoices can be deleted. Sent and paid invoices are kept for your records.' });
    }
    await deps.store.remove(id);
    res.json({ success: true, message: 'Invoice deleted' });
  }));

  router.get('/:id/pdf', ah(async (req, res) => {
    const id = idParam(req.params.id);
    const inv = id ? await deps.store.get(id) : null;
    if (!inv) return res.status(404).json({ success: false, message: 'Invoice not found' });
    const pdf = await renderInvoicePdf(inv, await company());
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${invoiceFileName(inv.number)}"`,
      'Cache-Control': 'no-store',
    });
    res.send(pdf);
  }));

  // Emails the PDF to the client (Settings > Email > Invoice email). A draft becomes "sent".
  router.post('/:id/email', ah(async (req, res) => {
    const id = idParam(req.params.id);
    const inv = id ? await deps.store.get(id) : null;
    if (!id || !inv) return res.status(404).json({ success: false, message: 'Invoice not found' });
    if (!inv.clientEmail) return res.status(400).json({ success: false, message: 'Add the client email first.' });
    const t = await deps.templates.get('invoice_email');
    if (!t.enabled) return res.status(409).json({ success: false, message: 'Invoice email is turned off in Settings > Email.' });
    const co = await company();
    const { subject, html } = renderTemplate(t, {
      client: inv.clientName, number: inv.number, total: formatMoney(inv.total, inv.currency),
      issue_date: formatDay(inv.issueDate), due_date: formatDay(inv.dueDate), company: co.name,
    });
    try {
      await deps.mailer.send({
        to: inv.clientEmail, replyTo: co.email || undefined, subject, html,
        fileName: invoiceFileName(inv.number), pdf: await renderInvoicePdf(inv, co),
      });
    } catch (e) {
      console.error(`Invoice ${id} email failed:`, e);
      return res.status(502).json({ success: false, message: `Email was not sent: ${e instanceof Error ? e.message : 'unknown error'}` });
    }
    const updated = inv.status === 'draft' ? await deps.store.setStatus(id, 'sent') : inv;
    res.json({ success: true, data: updated, message: `Invoice emailed to ${inv.clientEmail}.` });
  }));

  return router;
}
