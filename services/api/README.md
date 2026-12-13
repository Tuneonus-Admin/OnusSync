# TuneOnus Backend

Backend API for TuneOnus, prepared for deployment on Render.

## Folder Structure
```
api/
├── server.js          # Entry point
├── routes/            # Route definitions
├── controllers/       # Request handlers
├── package.json       # Dependencies and scripts
├── .env.example       # Example environment variables
└── README.md          # Documentation
```

## Stack
TypeScript + Express. Source in `src/`, compiled to `dist/`.

## Scripts
- `npm run dev` - run with auto-reload (tsx)
- `npm run lint` - type check (`tsc --noEmit`)
- `npm test` - API tests (node:test)
- `npm run build` - compile to `dist/`
- `npm start` - run compiled `dist/server.js`

## Endpoints
- `GET /health`, `GET /api/home`
- `POST /api/leads` - website contact form. zod validation, honeypot field `website`, 5 requests per 15 min per IP, stores a salted `ip_hash` (never the raw IP), emails an alert to `LEADS_ALERT_TO` and an auto-reply to the visitor via Resend. Email failures are saved on the lead (`alert_status`, `autoreply_status`, `*_error`).
- `POST /api/contact` - legacy, still works.
- `GET /api/blog/posts`, `GET /api/blog/posts/:slug` - published blog posts for the website build (no auth).
- `/api/admin/blog` - blog management for the dashboard (admin JWT): list, get, create, update, `PATCH /:id/status`, delete, `POST /preview` (Markdown to HTML), `POST /rebuild`. Posts are written in Markdown; the API turns them into escaped HTML. When a published post changes, the API calls `WEB_DEPLOY_HOOK_URL` so Vercel rebuilds www.tuneonus.com.
- `GET /api/careers/roles`, `GET /api/careers/roles/:slug` - open roles for the website build (no auth). `POST /api/careers/applications` - apply form: zod validation, honeypot `website`, 5 per hour per IP, role must be open, resume is an https link (no file storage), salted `ip_hash`, alert email to `CAREERS_ALERT_TO` (falls back to `LEADS_ALERT_TO`); a failed alert is saved in `alert_error`.
- `/api/admin/careers` - careers management (admin JWT): roles (list, get, create, update, `PATCH /roles/:id/status` draft/open/closed, delete, `POST /roles/preview`) and applications (list with filters and paging, `PATCH /applications/:id` status/notes, delete). When an open role changes, the API calls `WEB_DEPLOY_HOOK_URL`. Tables: `migrations/003_careers.sql`.
- `/api/admin/settings` - admin JWT. `GET /email`, `PUT /email/:key`, `DELETE /email/:key` (back to default) for the texts of `lead_autoreply`, `lead_alert`, `careers_alert`, `invoice_email`: on/off, subject, body with `{{placeholders}}`, alert recipients (empty = env default). `GET/PUT /company` - business details printed on invoices. No keys or passwords are stored.
- `/api/admin/invoices` - admin JWT. List (filters, paging), get, create (auto number `PREFIX/2026-27/0001` per April-March year), update, `PATCH /:id/status` draft/sent/paid, delete (drafts only), `GET /:id/pdf` (pdfkit), `POST /:id/email` (Resend, PDF attached, draft becomes sent). Totals are worked out by the API. Tables: `migrations/004_email_settings_invoices.sql`.

## Environment
See `.env.example`. Never commit `.env`.

## Render
- **Root Directory**: `services/api`
- **Build Command**: `npm install --include=dev && npm run build`
- **Start Command**: `npm start`
- Env vars: `DATABASE_URL`, `RESEND_API_KEY`, `IP_HASH_SALT`, `TRUST_PROXY=1`, optional `LEADS_ALERT_TO`, `CAREERS_ALERT_TO`, `MAIL_FROM`, `WEB_DEPLOY_HOOK_URL` (blog and careers).
