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

## Environment
See `.env.example`. Never commit `.env`.

## Render
- **Root Directory**: `services/api`
- **Build Command**: `npm install --include=dev && npm run build`
- **Start Command**: `npm start`
- Env vars: `DATABASE_URL`, `RESEND_API_KEY`, `IP_HASH_SALT`, `TRUST_PROXY=1`, optional `LEADS_ALERT_TO`, `MAIL_FROM`.
