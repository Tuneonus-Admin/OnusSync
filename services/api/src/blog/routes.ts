import { createHash } from 'node:crypto';
import { Router, type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
import { currentAdmin, requireAuth } from '../auth/middleware';
import { markdownToHtml, plainText, readingMinutes, slugify } from './markdown';
import type { SiteUpdate } from './siteUpdate';
import type { BlogStore, Post, PostInput } from './store';

type Handler = (req: Request, res: Response) => Promise<unknown>;
const ah = (fn: Handler) => (req: Request, res: Response, next: NextFunction) => { fn(req, res).catch(next); };

export type Rebuild = () => Promise<SiteUpdate>;

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const optional = (max: number) => z.string().trim().max(max).nullable().optional().transform((v) => v || null);

const postSchema = z.object({
  title: z.string().trim().min(3).max(200),
  slug: z.string().trim().toLowerCase().max(120).optional().default(''),
  excerpt: z.string().trim().max(300).optional().default(''),
  contentMd: z.string().trim().min(1).max(100_000),
  coverImageUrl: optional(1000).refine((v) => !v || /^https:\/\/[^\s"'<>]+$/i.test(v), 'Cover image must be an https:// URL'),
  coverImageAlt: optional(200),
  category: optional(60),
  authorName: z.string().trim().max(100).optional().transform((v) => v || 'TuneOnus'),
  status: z.enum(['draft', 'published']).default('draft'),
});

// Public shape: no markdown source, no admin fields.
const toPublic = (p: Post, withContent: boolean) => ({
  slug: p.slug, title: p.title, excerpt: p.excerpt, coverImageUrl: p.coverImageUrl, coverImageAlt: p.coverImageAlt,
  category: p.category, authorName: p.authorName, readingMinutes: p.readingMinutes,
  publishedAt: p.publishedAt, updatedAt: p.updatedAt, ...(withContent ? { contentHtml: p.contentHtml } : {}),
});

const idParam = (v: unknown) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
};

export function createPublicBlogRouter(store: BlogStore) {
  const router = Router();
  router.get('/posts', ah(async (_req, res) => {
    let posts: Post[];
    try {
      posts = await store.listPublished();
    } catch (e) {
      // Before migrations/002_blog.sql runs there is no table yet: show an empty blog, not an error.
      if ((e as { code?: string })?.code !== '42P01') throw e;
      posts = [];
    }
    res.json({ success: true, data: posts.map((p) => toPublic(p, false)) });
  }));
  router.get('/posts/:slug', ah(async (req, res) => {
    const slug = String(req.params.slug ?? '');
    const post = SLUG_RE.test(slug) ? await store.getPublished(slug) : null;
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
    res.json({ success: true, data: toPublic(post, true) });
  }));
  // Called once by the post page in the browser. The raw IP is never stored, only a hash with the day.
  router.post('/posts/:slug/view', ah(async (req, res) => {
    const slug = String(req.params.slug ?? '');
    if (!SLUG_RE.test(slug)) return res.status(404).json({ success: false, message: 'Post not found' });
    const day = new Date().toISOString().slice(0, 10);
    const visitor = createHash('sha256').update(`${req.ip ?? ''}|${req.get('user-agent') ?? ''}|${day}`).digest('hex');
    let views: number | null;
    try {
      views = await store.recordView(slug, visitor);
    } catch (e) {
      // Before migrations/006 runs the view table is missing: skip counting, don't break the page.
      const code = (e as { code?: string })?.code;
      if (code !== '42P01' && code !== '42703') throw e;
      return res.json({ success: true, counted: false });
    }
    if (views === null) return res.status(404).json({ success: false, message: 'Post not found' });
    res.json({ success: true, views });
  }));
  return router;
}

export function createAdminBlogRouter(store: BlogStore, rebuild: Rebuild) {
  const router = Router();
  router.use(requireAuth());

  // Validates the body and turns it into what the store saves. Sends the error itself.
  async function parseInput(req: Request, res: Response, exceptId?: number): Promise<PostInput | null> {
    const parsed = postSchema.safeParse(req.body);
    if (!parsed.success) {
      const fields = Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message]));
      res.status(400).json({ success: false, message: 'Please check the highlighted fields.', fields });
      return null;
    }
    const b = parsed.data;
    const slug = b.slug || slugify(b.title);
    if (!SLUG_RE.test(slug)) {
      res.status(400).json({ success: false, message: 'Please add a URL slug (a-z, 0-9 and dashes).', fields: { slug: 'Invalid slug' } });
      return null;
    }
    if (await store.slugTaken(slug, exceptId)) {
      res.status(409).json({ success: false, message: 'Another post already uses this URL slug.', fields: { slug: 'Already used' } });
      return null;
    }
    const text = plainText(b.contentMd);
    return {
      slug, title: b.title, excerpt: b.excerpt || (text.length > 160 ? `${text.slice(0, 157).trimEnd()}...` : text),
      contentMd: b.contentMd, contentHtml: markdownToHtml(b.contentMd), coverImageUrl: b.coverImageUrl,
      coverImageAlt: b.coverImageAlt, category: b.category, authorName: b.authorName,
      readingMinutes: readingMinutes(b.contentMd), status: b.status,
    };
  }

  // The website only needs a rebuild when a published post changed.
  const maybeRebuild = (wasPublished: boolean, isPublished: boolean): Promise<SiteUpdate> =>
    wasPublished || isPublished ? rebuild() : Promise.resolve('not-needed');

  router.get('/', ah(async (req, res) => {
    const status = req.query.status === 'draft' || req.query.status === 'published' ? req.query.status : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';
    const posts = await store.listAll({ status, search: search || undefined });
    res.json({ success: true, data: posts.map(({ contentHtml: _h, contentMd: _m, ...p }) => p) });
  }));

  router.post('/preview', (req, res) => {
    const md = typeof req.body?.contentMd === 'string' ? req.body.contentMd.slice(0, 100_000) : '';
    res.json({ success: true, data: { html: markdownToHtml(md), readingMinutes: readingMinutes(md) } });
  });

  router.post('/rebuild', ah(async (_req, res) => {
    res.json({ success: true, siteUpdate: await rebuild() });
  }));

  router.get('/:id', ah(async (req, res) => {
    const id = idParam(req.params.id);
    const post = id ? await store.get(id) : null;
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
    res.json({ success: true, data: post });
  }));

  router.post('/', ah(async (req, res) => {
    const input = await parseInput(req, res);
    if (!input) return;
    const post = await store.create(input, currentAdmin(res).name);
    const siteUpdate = await maybeRebuild(false, post.status === 'published');
    res.status(201).json({ success: true, data: post, siteUpdate });
  }));

  router.put('/:id', ah(async (req, res) => {
    const id = idParam(req.params.id);
    const before = id ? await store.get(id) : null;
    if (!id || !before) return res.status(404).json({ success: false, message: 'Post not found' });
    const wasPublished = before.status === 'published';
    const input = await parseInput(req, res, id);
    if (!input) return;
    const post = await store.update(id, input);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
    const siteUpdate = await maybeRebuild(wasPublished, post.status === 'published');
    res.json({ success: true, data: post, siteUpdate });
  }));

  router.patch('/:id/status', ah(async (req, res) => {
    const id = idParam(req.params.id);
    const status = req.body?.status;
    if (!id || (status !== 'draft' && status !== 'published')) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    const before = await store.get(id);
    if (!before) return res.status(404).json({ success: false, message: 'Post not found' });
    const changed = before.status !== status;
    const post = await store.setStatus(id, status);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
    const siteUpdate = changed ? await rebuild() : 'not-needed';
    res.json({ success: true, data: post, siteUpdate });
  }));

  router.delete('/:id', ah(async (req, res) => {
    const id = idParam(req.params.id);
    const before = id ? await store.get(id) : null;
    if (!id || !before) return res.status(404).json({ success: false, message: 'Post not found' });
    await store.remove(id);
    const siteUpdate = await maybeRebuild(before.status === 'published', false);
    res.json({ success: true, message: 'Post deleted', siteUpdate });
  }));

  return router;
}
