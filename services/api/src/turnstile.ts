import type { NextFunction, Request, Response } from 'express';
import { config } from './config';

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/** Checks a Cloudflare Turnstile token. Without TURNSTILE_SECRET_KEY the check is skipped. */
export async function verifyTurnstile(token: unknown, ip?: string): Promise<boolean> {
  if (!config.turnstileSecret) return true;
  if (typeof token !== 'string' || !token || token.length > 2048) return false;
  try {
    const body = new URLSearchParams({ secret: config.turnstileSecret, response: token });
    if (ip) body.set('remoteip', ip);
    const res = await fetch(VERIFY_URL, { method: 'POST', body, signal: AbortSignal.timeout(10_000) });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch (error) {
    console.error('Turnstile verify failed:', error instanceof Error ? error.message : error);
    return false;
  }
}

/** Express middleware: rejects the request unless body.turnstileToken passes. */
export function requireTurnstile() {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (await verifyTurnstile(req.body?.turnstileToken, req.ip)) return next();
    return res.status(400).json({ error: 'Please complete the security check and try again.', fields: { turnstile: 'Security check failed.' } });
  };
}
