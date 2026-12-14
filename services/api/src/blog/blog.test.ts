import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { createApp } from '../app';
import { config } from '../config';
import { signAccess } from '../auth/jwt';
import type { AdminStore } from '../auth/store';
import type { LeadAdminStore } from '../admin/store';
import type { BlogStore, Post } from './store';
import { markdownToHtml, slugify } from './markdown';

config.jwt.accessSecret = 'test-access-secret';
config.jwt.refreshSecret = 'test-refresh-secret';

function memoryStore(): BlogStore {
  const posts: Post[] = [];
  const seen = new Set<string>();
  let nextId = 1;
  const now = () => new Date().toISOString();
  return {
    async listPublished() { return posts.filter((p) => p.status === 'published'); },
    async getPublished(slug) { return posts.find((p) => p.slug === slug && p.status === 'published') ?? null; },
    async listAll() { return [...posts]; },
    async get(id) { return posts.find((p) => p.id === id) ?? null; },
    async slugTaken(slug, exceptId) { return posts.some((p) => p.slug === slug && p.id !== exceptId); },
    async create(input, createdBy) {
      const post: Post = { ...input, id: nextId++, createdBy, viewCount: 0, createdAt: now(), updatedAt: now(),
        publishedAt: input.status === 'published' ? now() : null };
      posts.push(post);
      return post;
    },
    async update(id, input) {
      const p = posts.find((x) => x.id === id);
      if (!p) return null;
      Object.assign(p, input, { updatedAt: now(), publishedAt: input.status === 'published' ? p.publishedAt ?? now() : p.publishedAt });
      return p;
    },
    async setStatus(id, status) {
      const p = posts.find((x) => x.id === id);
      if (!p) return null;
      p.status = status;
      if (status === 'published') p.publishedAt ??= now();
      return p;
    },
    async remove(id) {
      const i = posts.findIndex((p) => p.id === id);
      if (i < 0) return false;
      posts.splice(i, 1);
      return true;
    },
    async recordView(slug, visitor) {
      const p = posts.find((x) => x.slug === slug && x.status === 'published');
      if (!p) return null;
      if (!seen.has(`${p.id}|${visitor}`)) { seen.add(`${p.id}|${visitor}`); p.viewCount++; }
      return p.viewCount;
    },
  };
}

function setup() {
  let rebuilds = 0;
  const server = createApp({
    store: { async insert() { return 1; }, async setEmailStatus() {} },
    mailer: { async sendAlert() {}, async sendAutoReply() {} },
    admin: { users: {} as AdminStore, leads: {} as LeadAdminStore },
    blog: { store: memoryStore(), rebuild: async () => { rebuilds++; return 'started'; } },
  }).listen(0);
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
  const token = signAccess({ sub: '1', email: 'admin@example.com', name: 'Admin', role: 'admin' });
  const call = (path: string, init: { method?: string; body?: unknown; auth?: boolean } = {}) =>
    fetch(`${base}${path}`, {
      method: init.method ?? 'GET',
      headers: {
        'content-type': 'application/json',
        ...(init.auth === false ? {} : { authorization: `Bearer ${token}` }),
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
  after(() => server.close());
  return { call, rebuilds: () => rebuilds, close: () => server.close() };
}

const draft = { title: 'Hello Blog World', contentMd: '# Intro\n\nSome **bold** text.', category: 'News' };

test('admin routes need a token', async () => {
  const t = setup();
  assert.equal((await t.call('/admin/blog', { auth: false })).status, 401);
  assert.equal((await t.call('/admin/blog', { method: 'POST', body: draft, auth: false })).status, 401);
  t.close();
});

test('draft is hidden from public routes and needs no rebuild', async () => {
  const t = setup();
  const res = await t.call('/admin/blog', { method: 'POST', body: draft });
  assert.equal(res.status, 201);
  const body = (await res.json()) as { data: Post; siteUpdate: string };
  assert.equal(body.data.slug, 'hello-blog-world');
  assert.equal(body.siteUpdate, 'not-needed');
  assert.equal(t.rebuilds(), 0);
  assert.equal(((await (await t.call('/blog/posts', { auth: false })).json()) as { data: unknown[] }).data.length, 0);
  assert.equal((await t.call('/blog/posts/hello-blog-world', { auth: false })).status, 404);
  t.close();
});

test('publish shows the post publicly and starts a rebuild', async () => {
  const t = setup();
  const created = (await (await t.call('/admin/blog', { method: 'POST', body: draft })).json()) as { data: Post };
  const pub = await t.call(`/admin/blog/${created.data.id}/status`, { method: 'PATCH', body: { status: 'published' } });
  assert.equal(((await pub.json()) as { siteUpdate: string }).siteUpdate, 'started');
  const list = (await (await t.call('/blog/posts', { auth: false })).json()) as { data: Record<string, unknown>[] };
  assert.equal(list.data.length, 1);
  assert.equal(list.data[0]?.contentMd, undefined);
  const one = (await (await t.call('/blog/posts/hello-blog-world', { auth: false })).json()) as { data: { contentHtml: string } };
  assert.match(one.data.contentHtml, /<h2 id="intro">Intro<\/h2>/);
  assert.match(one.data.contentHtml, /<strong>bold<\/strong>/);
  assert.equal(t.rebuilds(), 1);
  // Deleting a published post rebuilds again.
  await t.call(`/admin/blog/${created.data.id}`, { method: 'DELETE' });
  assert.equal(t.rebuilds(), 2);
  t.close();
});

test('views count once per visitor and only for published posts', async () => {
  const t = setup();
  const created = (await (await t.call('/admin/blog', { method: 'POST', body: draft })).json()) as { data: Post };
  assert.equal((await t.call('/blog/posts/hello-blog-world/view', { method: 'POST', auth: false })).status, 404);
  await t.call(`/admin/blog/${created.data.id}/status`, { method: 'PATCH', body: { status: 'published' } });
  const first = (await (await t.call('/blog/posts/hello-blog-world/view', { method: 'POST', auth: false })).json()) as { views: number };
  const again = (await (await t.call('/blog/posts/hello-blog-world/view', { method: 'POST', auth: false })).json()) as { views: number };
  assert.equal(first.views, 1);
  assert.equal(again.views, 1);
  const list = (await (await t.call('/admin/blog')).json()) as { data: Post[] };
  assert.equal(list.data[0]?.viewCount, 1);
  t.close();
});

test('API sends security headers', async () => {
  const t = setup();
  const res = await t.call('/blog/posts', { auth: false });
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('x-powered-by'), null);
  assert.match(res.headers.get('content-security-policy') ?? '', /default-src 'none'/);
  t.close();
});

test('duplicate slug and bad cover URL are rejected', async () => {
  const t = setup();
  await t.call('/admin/blog', { method: 'POST', body: draft });
  assert.equal((await t.call('/admin/blog', { method: 'POST', body: draft })).status, 409);
  const bad = await t.call('/admin/blog', { method: 'POST', body: { ...draft, slug: 'other', coverImageUrl: 'javascript:alert(1)' } });
  assert.equal(bad.status, 400);
  t.close();
});

test('markdown escapes HTML and unsafe links', () => {
  const html = markdownToHtml('<script>alert(1)</script>\n\n[x](javascript:alert(1)) [ok](https://example.com)');
  assert.doesNotMatch(html, /<script>/);
  assert.doesNotMatch(html, /href="javascript/);
  assert.match(html, /<a href="https:\/\/example.com" target="_blank" rel="noopener noreferrer">ok<\/a>/);
  assert.match(markdownToHtml('- a\n- b\n\n1. one'), /<ul><li>a<\/li><li>b<\/li><\/ul>\n<ol><li>one<\/li><\/ol>/);
  assert.equal(slugify('Café & AI: 2027 Guide!'), 'cafe-ai-2027-guide');
});
