import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { config } from './config';
import { getHome, submitContact } from './controllers/apiController';
import { createLeadHandler } from './leads/controller';
import { requireTurnstile } from './turnstile';
import type { LeadStore } from './leads/store';
import type { Mailer } from './leads/email';
import { createAuthRouter } from './auth/routes';
import type { AdminStore } from './auth/store';
import { createAdminRouter } from './admin/routes';
import type { LeadAdminStore } from './admin/store';
import { createAdminBlogRouter, createPublicBlogRouter, type Rebuild } from './blog/routes';
import type { BlogStore } from './blog/store';
import { triggerSiteRebuild } from './blog/siteUpdate';
import { createAdminCareersRouter, createPublicCareersRouter } from './careers/routes';
import type { CareersStore } from './careers/store';
import type { CareersMailer } from './careers/email';
import { createAdminSettingsRouter } from './settings/routes';
import type { EmailTemplateStore, TemplateSource } from './settings/emailTemplates';
import type { CompanyStore } from './settings/company';
import { createAdminInvoicesRouter } from './invoices/routes';
import type { InvoiceStore } from './invoices/store';
import type { InvoiceMailer } from './invoices/email';

const allowedOrigins = ['https://tuneonus.com', 'https://www.tuneonus.com', 'http://localhost:3000'];

export function createApp(deps: {
  store: LeadStore;
  mailer: Mailer;
  rateLimitMax?: number;
  // Admin dashboard API. Left out in tests that only cover the public lead form.
  admin?: { users: AdminStore; leads: LeadAdminStore; loginLimitMax?: number };
  // Blog: public read routes, plus admin routes when `admin` is set.
  blog?: { store: BlogStore; rebuild?: Rebuild };
  // Careers: open roles and applications (public), role and application management (admin).
  careers?: { store: CareersStore; mailer: CareersMailer; rebuild?: Rebuild; applyLimitMax?: number };
  // Admin only: email texts, business details, invoices.
  settings?: { templates: EmailTemplateStore; source: TemplateSource; company: CompanyStore };
  invoices?: { store: InvoiceStore; mailer: InvoiceMailer };
}) {
  const app = express();
  if (config.trustProxy) app.set('trust proxy', config.trustProxy);
  app.disable('x-powered-by');
  // Security headers. The API only returns JSON and PDFs, so the strictest CSP fits.
  // Cross-origin resource policy stays open because the dashboard and website live on other domains.
  app.use(helmet({
    contentSecurityPolicy: { directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] } },
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }));

  app.use(cors({
    origin(origin, callback) {
      // No origin = curl or server-to-server. Localhost and LAN are allowed for development.
      if (!origin || origin.startsWith('http://localhost') || origin.startsWith('http://192.168.')
        || origin.startsWith('http://127.0.0.1') || allowedOrigins.includes(origin)
        || config.adminOrigins.includes(origin)) {
        callback(null, true);
      } else {
        console.warn(`Origin blocked by CORS: ${origin}`);
        callback(new Error('Not allowed by CORS'));
      }
    },
    // Lets the dashboard send its refresh cookie to /api/auth.
    credentials: true,
    // Lets the dashboard read the invoice PDF file name.
    exposedHeaders: ['Content-Disposition'],
  }));
  // Blog posts can be long, so the admin blog routes take bigger bodies than the rest of the API.
  app.use('/api/admin/blog', express.json({ limit: '1mb' }));
  app.use('/api/admin/careers', express.json({ limit: '200kb' }));
  app.use('/api/admin/invoices', express.json({ limit: '200kb' }));
  app.use(express.json({ limit: '20kb' }));

  app.get('/health', (_req, res) => { res.status(200).json({ status: 'ok' }); });

  const leadLimiter = rateLimit({
    windowMs: config.rateLimit.windowMs,
    limit: deps.rateLimitMax ?? config.rateLimit.max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({ error: 'Too many messages from your network. Please try again in a few minutes.' });
    },
  });

  app.get('/api/home', getHome);
  app.post('/api/contact', submitContact);
  app.post('/api/leads', leadLimiter, requireTurnstile(), createLeadHandler(deps.store, deps.mailer));

  if (deps.admin) {
    app.use('/api/auth', createAuthRouter(deps.admin.users, deps.admin.loginLimitMax));
    if (deps.blog) app.use('/api/admin/blog', createAdminBlogRouter(deps.blog.store, deps.blog.rebuild ?? triggerSiteRebuild));
    if (deps.careers) {
      app.use('/api/admin/careers', createAdminCareersRouter(deps.careers.store, deps.careers.rebuild ?? triggerSiteRebuild));
    }
    if (deps.settings) {
      app.use('/api/admin/settings', createAdminSettingsRouter(deps.settings));
      if (deps.invoices) {
        app.use('/api/admin/invoices', createAdminInvoicesRouter({
          store: deps.invoices.store, mailer: deps.invoices.mailer, company: deps.settings.company, templates: deps.settings.source,
        }));
      }
    }
    app.use('/api/admin', createAdminRouter(deps.admin.leads));
  }
  if (deps.blog) {
    // Views are counted once per visitor per day anyway; this only stops floods.
    app.use('/api/blog/posts/:slug/view', rateLimit({ windowMs: 15 * 60 * 1000, limit: 60, standardHeaders: true, legacyHeaders: false }));
    app.use('/api/blog', createPublicBlogRouter(deps.blog.store));
  }
  if (deps.careers) {
    app.use('/api/careers', createPublicCareersRouter(deps.careers.store, deps.careers.mailer, deps.careers.applyLimitMax));
  }

  // Bad JSON and other errors: never leak internals.
  app.use((err: unknown, req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const status = (err as { status?: number })?.status === 400 ? 400 : 500;
    // Log the real cause for Render logs (no body or headers, so no secrets).
    console.error(`API error ${status} on ${req.method} ${req.path}:`, err instanceof Error ? (err.stack || err.message) : err);
    res.status(status).json({ error: status === 400 ? 'Invalid request body.' : 'Something went wrong.' });
  });

  return app;
}
