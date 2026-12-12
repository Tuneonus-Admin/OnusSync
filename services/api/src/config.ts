import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT) || 5000,
  databaseUrl: process.env.DATABASE_URL ?? '',
  resendApiKey: process.env.RESEND_API_KEY ?? '',
  alertTo: process.env.LEADS_ALERT_TO || 'info@tuneonus.com',
  mailFrom: process.env.MAIL_FROM || 'TuneOnus <info@tuneonus.com>',
  // Salt for hashing visitor IPs. Set a long random value in production.
  ipHashSalt: process.env.IP_HASH_SALT ?? '',
  // Render sits behind one proxy, so set TRUST_PROXY=1 there to get the real client IP.
  trustProxy: Number(process.env.TRUST_PROXY ?? 0),
  rateLimit: { windowMs: 15 * 60 * 1000, max: 5 },
};
