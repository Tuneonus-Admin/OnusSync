# TuneOnus

One repository for the TuneOnus websites and backend. Each app is its own
project with its own `package.json`. The Next.js apps are each their own Vercel
project that points at its folder through Vercel's **Root Directory** setting.

| Folder | What | Deploy |
| --- | --- | --- |
| `apps/web` | www.tuneonus.com (main website, Next.js) | Vercel, Root Directory `apps/web` |
| `apps/ai` | ai.tuneonus.com (TuneOnus AI products hub, Next.js) | Vercel, Root Directory `apps/ai` |
| `services/api` | api.tuneonus.com (Express + Neon Postgres backend) | Render, Root Directory `services/api` |
| `apps/dashboard` | admin.tuneonus.com (admin panel: login, leads, charts, Next.js) | Vercel, Root Directory `apps/dashboard` |
| `packages/shared` | Planned: code shared between apps (not created yet) | - |

`services/api` was brought in from the old `tuneonus-api` repo with its git
history kept (`git subtree`).

## Working on a project

```bash
cd apps/web   # or apps/ai, or services/api
npm install
npm run dev
```

## Working on an app

```bash
cd apps/web   # or apps/ai
npm install
npm run dev
```

## Environment variables

- `apps/web`: see `apps/web/.env.example` (`NEXT_PUBLIC_WHATSAPP_NUMBER`, plus
  `NEXT_PUBLIC_API_URL` for the contact form). Set them in the www Vercel project.
- `apps/ai`: none yet.
- `apps/dashboard`: see `apps/dashboard/.env.example` (`NEXT_PUBLIC_API_URL`).
- `services/api`: see `services/api/.env.example` (`PORT`, `DATABASE_URL`, `ADMIN_ORIGINS`, `JWT_*`, `COOKIE_SECURE`, `DASHBOARD_TZ`). Never commit `.env` files.

### Admin dashboard setup

1. Run the migration on Neon: `cd services/api && npm run db:migrate` (or paste `migrations/001_admin_dashboard.sql` in the Neon SQL editor).
2. Create the first admin: `npm run admin:create -- --email you@tuneonus.com --name "Your Name"` (asks for the password, min 12 chars).
3. Local dev: API on port 5000 with `COOKIE_SECURE=0`, dashboard with `cd apps/dashboard && npm run dev` (port 3001).

## Adding an AI product to the hub

Add an entry to `products` in `apps/ai/src/lib/site.ts` and bump `lastUpdated`.
