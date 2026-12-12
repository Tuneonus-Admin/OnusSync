import { Router, type Request, type Response } from 'express';
import bcrypt from 'bcryptjs';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { config } from '../config';
import { authConfigured, signAccess, signRefresh, verifyRefresh } from './jwt';
import { publicUser, type AdminStore, type AdminUser } from './store';

const COOKIE = 'tuneonus_admin_rt';
const COOKIE_PATH = '/api/auth';
// Used when the email is unknown, so a wrong email takes as long as a wrong password.
let dummyHash: string | null = null;
const getDummyHash = () => (dummyHash ??= bcrypt.hashSync('not-a-real-password', 12));

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1).max(200),
});

function readCookie(req: Request, name: string): string | null {
  for (const part of (req.get('cookie') ?? '').split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return null;
}

const cookieOptions = () => ({
  httpOnly: true,
  secure: config.cookieSecure,
  sameSite: 'strict' as const,
  path: COOKIE_PATH,
});

function issueTokens(res: Response, user: AdminUser) {
  const accessToken = signAccess({ sub: String(user.id), email: user.email, name: user.name, role: user.role });
  res.cookie(COOKIE, signRefresh({ sub: String(user.id), ver: user.tokenVersion }), {
    ...cookieOptions(),
    maxAge: config.jwt.refreshExpiryDays * 24 * 60 * 60 * 1000,
  });
  return accessToken;
}

export function createAuthRouter(store: AdminStore, loginLimitMax?: number) {
  const router = Router();
  const notConfigured = (res: Response) =>
    res.status(503).json({ success: false, message: 'Admin login is not configured.' });

  const loginLimiter = rateLimit({
    windowMs: config.loginRateLimit.windowMs,
    limit: loginLimitMax ?? config.loginRateLimit.max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({ success: false, message: 'Too many login attempts. Please try again in a few minutes.' });
    },
  });

  router.post('/login', loginLimiter, async (req, res, next) => {
    try {
      if (!authConfigured()) return notConfigured(res);
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ success: false, message: 'Email and password are required' });
      const { email, password } = parsed.data;

      const user = await store.findByEmail(email);
      const ok = await bcrypt.compare(password, user?.passwordHash ?? getDummyHash());
      if (!user || !ok) return res.status(401).json({ success: false, message: 'Invalid credentials' });
      if (!user.isActive) return res.status(403).json({ success: false, message: 'Account is deactivated' });

      await store.touchLogin(user.id);
      const accessToken = issueTokens(res, user);
      return res.json({ success: true, message: 'Login successful', accessToken, user: publicUser(user) });
    } catch (e) {
      next(e);
    }
  });

  router.post('/refresh', async (req, res, next) => {
    try {
      if (!authConfigured()) return notConfigured(res);
      const token = readCookie(req, COOKIE);
      const decoded = token ? verifyRefresh(token) : null;
      if (!decoded) return res.status(401).json({ success: false, message: 'Invalid refresh token' });

      const user = await store.findById(Number(decoded.sub));
      if (!user || !user.isActive || user.tokenVersion !== decoded.ver) {
        res.clearCookie(COOKIE, cookieOptions());
        return res.status(401).json({ success: false, message: 'User not found or inactive' });
      }
      // Rotate the refresh cookie on every refresh.
      const accessToken = issueTokens(res, user);
      return res.json({ success: true, accessToken, user: publicUser(user) });
    } catch (e) {
      next(e);
    }
  });

  router.post('/logout', (_req, res) => {
    res.clearCookie(COOKIE, cookieOptions());
    res.json({ success: true, message: 'Logged out successfully' });
  });

  return router;
}
