import { Router, type NextFunction, type Request, type Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import { config } from '../config';
import { requireTurnstile } from '../turnstile';
import { currentAdmin, requireAuth } from '../auth/middleware';
import { markdownToHtml, plainText, slugify } from '../blog/markdown';
import type { Rebuild } from '../blog/routes';
import type { SiteUpdate } from '../blog/siteUpdate';
import type { CareersMailer } from './email';
import {
  APPLICATION_STATUSES, ROLE_STATUSES, SLUG_RE, applicationSchema, applicationUpdateSchema, fieldErrors, roleSchema,
  type ApplicationStatus, type RoleStatus,
} from './schema';
import type { CareersStore, Role, RoleInput } from './store';

type Handler = (req: Request, res: Response) => Promise<unknown>;
const ah = (fn: Handler) => (req: Request, res: Response, next: NextFunction) => { fn(req, res).catch(next); };
const idParam = (v: unknown) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
};
// Before migrations/003_careers.sql runs there are no tables yet: show no roles, not an error.
const missingTable = (e: unknown) => (e as { code?: string })?.code === '42P01';

// Public shape: no markdown source, no admin fields.
const toPublic = (r: Role, withDescription: boolean) => ({
  slug: r.slug, title: r.title, department: r.department, location: r.location, employmentType: r.employmentType,
  workMode: r.workMode, summary: r.summary, openedAt: r.openedAt, updatedAt: r.updatedAt,
  ...(withDescription ? { descriptionHtml: r.descriptionHtml } : {}),
});

export function createPublicCareersRouter(store: CareersStore, mailer: CareersMailer, applyLimitMax?: number) {
  const router = Router();

  router.get('/roles', ah(async (_req, res) => {
    let roles: Role[] = [];
    try {
      roles = await store.listOpenRoles();
    } catch (e) {
      if (!missingTable(e)) throw e;
    }
    res.json({ success: true, data: roles.map((r) => toPublic(r, false)) });
  }));

  router.get('/roles/:slug', ah(async (req, res) => {
    const slug = String(req.params.slug ?? '');
    const role = SLUG_RE.test(slug) ? await store.getOpenRole(slug) : null;
    if (!role) return res.status(404).json({ success: false, message: 'Role not found' });
    res.json({ success: true, data: toPublic(role, true) });
  }));

  const applyLimiter = rateLimit({
    windowMs: config.applyRateLimit.windowMs,
    limit: applyLimitMax ?? config.applyRateLimit.max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({ error: 'Too many applications from your network. Please try again later.' });
    },
  });

  router.post('/applications', applyLimiter, requireTurnstile(), ah(async (req, res) => {
    const parsed = applicationSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please check the highlighted fields.', fields: fieldErrors(parsed.error) });
    }
    const input = parsed.data;
    const ok = { message: 'Thanks! We received your application.' };
    // Honeypot filled: pretend success so bots learn nothing, save nothing.
    if (input.website) return res.status(201).json(ok);

    const role = await store.getOpenRole(input.roleSlug);
    if (!role) return res.status(404).json({ error: 'This role is no longer open.' });

    let id: number;
    try {
      id = await store.insertApplication(role, input, { ip: req.ip ?? 'unknown', userAgent: req.get('user-agent') ?? '' });
    } catch (error) {
      console.error('Application save failed:', error);
      return res.status(500).json({ error: 'Could not save your application. Please try again later.' });
    }
    // Saved. An email problem is recorded on the application, not shown to the applicant.
    const failure = await mailer.sendApplicationAlert(input, role.title, id)
      .then(() => null, (e: unknown) => (e instanceof Error ? e.message : String(e)));
    if (failure) {
      console.error(`Application ${id} alert email failed:`, failure);
      await store.setAlertError(id, failure).catch((e) => console.error('Alert status update failed:', e));
    }
    return res.status(201).json(ok);
  }));

  return router;
}

export function createAdminCareersRouter(store: CareersStore, rebuild: Rebuild) {
  const router = Router();
  router.use(requireAuth());

  async function parseRole(req: Request, res: Response, exceptId?: number): Promise<RoleInput | null> {
    const parsed = roleSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: 'Please check the highlighted fields.', fields: fieldErrors(parsed.error) });
      return null;
    }
    const b = parsed.data;
    const slug = b.slug || slugify(b.title);
    if (!SLUG_RE.test(slug)) {
      res.status(400).json({ success: false, message: 'Please add a URL slug (a-z, 0-9 and dashes).', fields: { slug: 'Invalid slug' } });
      return null;
    }
    if (await store.slugTaken(slug, exceptId)) {
      res.status(409).json({ success: false, message: 'Another role already uses this URL slug.', fields: { slug: 'Already used' } });
      return null;
    }
    const text = plainText(b.descriptionMd);
    return {
      slug, title: b.title, department: b.department, location: b.location, employmentType: b.employmentType,
      workMode: b.workMode, summary: b.summary || (text.length > 160 ? `${text.slice(0, 157).trimEnd()}...` : text),
      descriptionMd: b.descriptionMd, descriptionHtml: markdownToHtml(b.descriptionMd), status: b.status,
    };
  }

  // The website only lists open roles, so it needs a rebuild only when an open role changed.
  const maybeRebuild = (wasOpen: boolean, isOpen: boolean): Promise<SiteUpdate> =>
    wasOpen || isOpen ? rebuild() : Promise.resolve('not-needed');

  // Roles
  router.get('/roles', ah(async (req, res) => {
    const s = req.query.status;
    const status = typeof s === 'string' && (ROLE_STATUSES as readonly string[]).includes(s) ? (s as RoleStatus) : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';
    const roles = await store.listRoles({ status, search: search || undefined });
    res.json({ success: true, data: roles.map(({ descriptionHtml: _h, descriptionMd: _m, ...r }) => r) });
  }));

  router.post('/roles/preview', (req, res) => {
    const md = typeof req.body?.descriptionMd === 'string' ? req.body.descriptionMd.slice(0, 50_000) : '';
    res.json({ success: true, data: { html: markdownToHtml(md) } });
  });

  router.get('/roles/:id', ah(async (req, res) => {
    const id = idParam(req.params.id);
    const role = id ? await store.getRole(id) : null;
    if (!role) return res.status(404).json({ success: false, message: 'Role not found' });
    res.json({ success: true, data: role });
  }));

  router.post('/roles', ah(async (req, res) => {
    const input = await parseRole(req, res);
    if (!input) return;
    const role = await store.createRole(input, currentAdmin(res).name);
    const siteUpdate = await maybeRebuild(false, role.status === 'open');
    res.status(201).json({ success: true, data: role, siteUpdate });
  }));

  router.put('/roles/:id', ah(async (req, res) => {
    const id = idParam(req.params.id);
    const before = id ? await store.getRole(id) : null;
    if (!id || !before) return res.status(404).json({ success: false, message: 'Role not found' });
    const wasOpen = before.status === 'open';
    const input = await parseRole(req, res, id);
    if (!input) return;
    const role = await store.updateRole(id, input);
    if (!role) return res.status(404).json({ success: false, message: 'Role not found' });
    const siteUpdate = await maybeRebuild(wasOpen, role.status === 'open');
    res.json({ success: true, data: role, siteUpdate });
  }));

  router.patch('/roles/:id/status', ah(async (req, res) => {
    const id = idParam(req.params.id);
    const status = req.body?.status;
    if (!id || !(ROLE_STATUSES as readonly string[]).includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    const before = await store.getRole(id);
    if (!before) return res.status(404).json({ success: false, message: 'Role not found' });
    const wasOpen = before.status === 'open';
    const changed = before.status !== status;
    const role = await store.setRoleStatus(id, status as RoleStatus);
    if (!role) return res.status(404).json({ success: false, message: 'Role not found' });
    const siteUpdate = changed ? await maybeRebuild(wasOpen, role.status === 'open') : 'not-needed';
    res.json({ success: true, data: role, siteUpdate });
  }));

  router.delete('/roles/:id', ah(async (req, res) => {
    const id = idParam(req.params.id);
    const before = id ? await store.getRole(id) : null;
    if (!id || !before) return res.status(404).json({ success: false, message: 'Role not found' });
    await store.removeRole(id);
    const siteUpdate = await maybeRebuild(before.status === 'open', false);
    res.json({ success: true, message: 'Role deleted. Its applications are kept.', siteUpdate });
  }));

  // Applications
  router.get('/applications/stats', ah(async (_req, res) => {
    res.json({ success: true, data: await store.applicationStats() });
  }));

  router.get('/applications', ah(async (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(500, Math.max(1, Number(req.query.limit) || 20));
    const s = req.query.status;
    const status = typeof s === 'string' && (APPLICATION_STATUSES as readonly string[]).includes(s) ? (s as ApplicationStatus) : undefined;
    const roleId = idParam(req.query.roleId) ?? undefined;
    const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';
    const { rows, total } = await store.listApplications({ page, limit, status, roleId, search: search || undefined });
    const pages = Math.max(1, Math.ceil(total / limit));
    res.json({ success: true, data: rows, pagination: { page, limit, total, pages, hasPrev: page > 1, hasNext: page < pages } });
  }));

  router.patch('/applications/:id', ah(async (req, res) => {
    const id = idParam(req.params.id);
    const parsed = applicationUpdateSchema.safeParse(req.body);
    if (!id || !parsed.success) {
      return res.status(400).json({ success: false, message: 'Invalid update', ...(parsed.success ? {} : { fields: fieldErrors(parsed.error) }) });
    }
    const app = await store.updateApplication(id, parsed.data);
    if (!app) return res.status(404).json({ success: false, message: 'Application not found' });
    res.json({ success: true, data: app });
  }));

  router.delete('/applications/:id', ah(async (req, res) => {
    const id = idParam(req.params.id);
    if (!id || !(await store.removeApplication(id))) return res.status(404).json({ success: false, message: 'Application not found' });
    res.json({ success: true, message: 'Application deleted' });
  }));

  return router;
}
