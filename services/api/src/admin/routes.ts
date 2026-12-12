import { Router, type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
import { currentAdmin, requireAuth } from '../auth/middleware';
import type { LeadAdminStore } from './store';

type Handler = (req: Request, res: Response) => Promise<unknown>;
const ah = (fn: Handler) => (req: Request, res: Response, next: NextFunction) => { fn(req, res).catch(next); };

const optionalText = (max: number) => z.string().trim().max(max).nullable().optional()
  .transform((v) => (v === undefined ? undefined : v || null));
const optionalDate = z.iso.datetime({ offset: true }).nullable().optional();

const statusSchema = z.object({
  status: z.number().int().min(0).max(3),
  assignedTo: optionalText(100),
  note: optionalText(1000),
  followUpDate: optionalDate,
});
const historyPatchSchema = z.object({
  assignedTo: optionalText(100),
  note: optionalText(1000),
  followUpDate: optionalDate,
});
const listSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(15),
  status: z.coerce.number().int().min(0).max(3).optional(),
  source: z.string().trim().max(60).optional(),
  pagePath: z.string().trim().max(200).optional(),
  searchTerm: z.string().trim().max(100).optional(),
  sortBy: z.enum(['newest', 'oldest']).default('newest'),
});

// Empty query values ("status=") mean "no filter".
const cleanQuery = (q: Request['query']) =>
  Object.fromEntries(Object.entries(q).filter(([, v]) => typeof v === 'string' && v !== ''));

const idParam = (v: unknown) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
};

export function createAdminRouter(store: LeadAdminStore) {
  const router = Router();
  router.use(requireAuth());

  // ── Leads ──
  router.get('/leads', ah(async (req, res) => {
    const parsed = listSchema.safeParse(cleanQuery(req.query));
    if (!parsed.success) return res.status(400).json({ success: false, message: 'Invalid filters' });
    const { leads, pagination } = await store.list(parsed.data);
    res.json({ success: true, data: leads, pagination });
  }));

  router.get('/leads/:id', ah(async (req, res) => {
    const id = idParam(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: 'Invalid lead ID' });
    const lead = await store.get(id);
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });
    res.json({ success: true, data: lead });
  }));

  // Adds a status history entry (status + optional note, assignee, follow-up).
  router.patch('/leads/:id', ah(async (req, res) => {
    const id = idParam(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: 'Invalid lead ID' });
    const parsed = statusSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: 'Invalid status update' });
    if (!(await store.get(id))) return res.status(404).json({ success: false, message: 'Lead not found' });
    const b = parsed.data;
    const lead = await store.addStatus(id, {
      status: b.status, changedBy: currentAdmin(res).name, assignedTo: b.assignedTo ?? null,
      note: b.note ?? null, followUpDate: b.followUpDate ?? null,
    });
    res.json({ success: true, message: 'Status updated successfully', data: lead });
  }));

  router.get('/leads/:id/history', ah(async (req, res) => {
    const id = idParam(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: 'Invalid lead ID' });
    res.json({ success: true, data: await store.history(id) });
  }));

  router.patch('/leads/:id/history/:historyId', ah(async (req, res) => {
    const id = idParam(req.params.id);
    const historyId = idParam(req.params.historyId);
    if (!id || !historyId) return res.status(400).json({ success: false, message: 'Invalid ID' });
    const parsed = historyPatchSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: 'Invalid note update' });
    const entry = await store.updateHistory(id, historyId, parsed.data);
    if (!entry) return res.status(404).json({ success: false, message: 'History entry not found' });
    res.json({ success: true, message: 'Note updated successfully', data: entry });
  }));

  router.delete('/leads/:id/history/:historyId', ah(async (req, res) => {
    const id = idParam(req.params.id);
    const historyId = idParam(req.params.historyId);
    if (!id || !historyId) return res.status(400).json({ success: false, message: 'Invalid ID' });
    if (!(await store.deleteHistory(id, historyId))) {
      return res.status(404).json({ success: false, message: 'History entry not found' });
    }
    res.json({ success: true, message: 'Note deleted successfully', data: await store.get(id) });
  }));

  // ── Dashboard ──
  router.get('/dashboard/stats', ah(async (_req, res) => {
    res.json({ success: true, stats: await store.stats() });
  }));
  router.get('/dashboard/charts', ah(async (_req, res) => {
    res.json({ success: true, charts: await store.charts() });
  }));
  router.get('/dashboard/trend', ah(async (req, res) => {
    const range = req.query.range === '30days' || req.query.range === 'yearly' ? req.query.range : '7days';
    res.json({ success: true, range, trend: await store.trend(range) });
  }));

  return router;
}
