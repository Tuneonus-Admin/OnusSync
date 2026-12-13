import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT) || 5000,
  databaseUrl: process.env.DATABASE_URL ?? '',
  resendApiKey: process.env.RESEND_API_KEY ?? '',
  alertTo: process.env.LEADS_ALERT_TO || 'info@tuneonus.com',
  // New job applications are emailed here. Defaults to the lead alert inbox.
  careersAlertTo: process.env.CAREERS_ALERT_TO || process.env.LEADS_ALERT_TO || 'info@tuneonus.com',
  mailFrom: process.env.MAIL_FROM || 'TuneOnus <info@tuneonus.com>',
  // Salt for hashing visitor IPs. Set a long random value in production.
  ipHashSalt: process.env.IP_HASH_SALT ?? '',
  // Render sits behind one proxy, so set TRUST_PROXY=1 there to get the real client IP.
  trustProxy: Number(process.env.TRUST_PROXY ?? 0),
  rateLimit: { windowMs: 15 * 60 * 1000, max: 5 },
  applyRateLimit: { windowMs: 60 * 60 * 1000, max: 5 },
  // Admin dashboard (admin.tuneonus.com)
  adminOrigins: (process.env.ADMIN_ORIGINS || 'https://admin.tuneonus.com')
    .split(',').map((o) => o.trim()).filter(Boolean),
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET ?? '',
    refreshSecret: process.env.JWT_REFRESH_SECRET ?? '',
    accessExpiry: process.env.JWT_ACCESS_EXPIRY || '15m',
    refreshExpiryDays: Number(process.env.JWT_REFRESH_EXPIRY_DAYS) || 7,
  },
  // Secure cookies need HTTPS. Keep 0 only for local development.
  cookieSecure: process.env.COOKIE_SECURE !== '0',
  loginRateLimit: { windowMs: 15 * 60 * 1000, max: 10 },
  // Dashboard charts group leads by day in this time zone.
  dashboardTimeZone: process.env.DASHBOARD_TZ || 'Asia/Kolkata',
  // Vercel Deploy Hook for the www.tuneonus.com project. Called when a published blog post changes.
  webDeployHookUrl: process.env.WEB_DEPLOY_HOOK_URL ?? '',
  // Cloudflare Turnstile secret for the lead and careers forms. Empty = check skipped.
  turnstileSecret: process.env.TURNSTILE_SECRET_KEY ?? '',
};
