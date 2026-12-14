import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { createApp } from '../app';
import { config } from '../config';
import { signAccess } from '../auth/jwt';
import type { AdminStore } from '../auth/store';
import type { LeadAdminStore } from '../admin/store';
import type { Application, CareersStore, Role } from './store';

config.jwt.accessSecret = 'test-access-secret';
config.jwt.refreshSecret = 'test-refresh-secret';

function memoryStore(): CareersStore & { apps: Application[] } {
  const roles: Role[] = [];
  const apps: Application[] = [];
  let nextId = 1;
  const now = () => new Date().toISOString();
  return {
    apps,
    async listOpenRoles() { return roles.filter((r) => r.status === 'open'); },
    async getOpenRole(slug) { return roles.find((r) => r.slug === slug && r.status === 'open') ?? null; },
    async listRoles() { return roles.map((r) => ({ ...r, applicationCount: apps.filter((a) => a.roleId === r.id).length })); },
    async getRole(id) { return roles.find((r) => r.id === id) ?? null; },
    async slugTaken(slug, exceptId) { return roles.some((r) => r.slug === slug && r.id !== exceptId); },
    async createRole(input, createdBy) {
      const role: Role = { ...input, id: nextId++, createdBy, createdAt: now(), updatedAt: now(),
        openedAt: input.status === 'open' ? now() : null };
      roles.push(role);
      return role;
    },
    async updateRole(id, input) {
      const r = roles.find((x) => x.id === id);
      if (!r) return null;
      Object.assign(r, input, { updatedAt: now(), openedAt: input.status === 'open' ? r.openedAt ?? now() : r.openedAt });
      return r;
    },
    async setRoleStatus(id, status) {
      const r = roles.find((x) => x.id === id);
      if (!r) return null;
      r.status = status;
      if (status === 'open') r.openedAt ??= now();
      return r;
    },
    async removeRole(id) {
      const i = roles.findIndex((r) => r.id === id);
      if (i < 0) return false;
      roles.splice(i, 1);
      for (const a of apps) if (a.roleId === id) a.roleId = null;
      return true;
    },
    async insertApplication(role, a) {
      const app: Application = {
        id: nextId++, roleId: role.id, roleTitle: role.title, roleSlug: role.slug, name: a.name, email: a.email,
        phone: a.phone, location: a.location, experience: a.experience, resumeUrl: a.resumeUrl, linkedinUrl: a.linkedinUrl,
        portfolioUrl: a.portfolioUrl, message: a.message, status: 'new', notes: null, alertError: null,
        createdAt: now(), updatedAt: now(),
      };
      apps.push(app);
      return app.id;
    },
    async setAlertError(id, error) { const a = apps.find((x) => x.id === id); if (a) a.alertError = error; },
    async listApplications(f) {
      const rows = apps.filter((a) => (!f.status || a.status === f.status) && (!f.roleId || a.roleId === f.roleId));
      return { rows, total: rows.length };
    },
    async updateApplication(id, patch) {
      const a = apps.find((x) => x.id === id);
      if (!a) return null;
      if (patch.status) a.status = patch.status;
      if (patch.notes !== undefined) a.notes = patch.notes;
      return a;
    },
    async removeApplication(id) {
      const i = apps.findIndex((a) => a.id === id);
      if (i < 0) return false;
      apps.splice(i, 1);
      return true;
    },
    async applicationStats() {
      const byStatus: Record<string, number> = {};
      const roles = new Map<string, number>();
      for (const a of apps) {
        byStatus[a.status] = (byStatus[a.status] ?? 0) + 1;
        roles.set(a.roleTitle, (roles.get(a.roleTitle) ?? 0) + 1);
      }
      return { total: apps.length, byStatus, byRole: [...roles].map(([roleTitle, count]) => ({ roleTitle, count })) };
    },
  };
}

function setup(opts: { mailFails?: boolean } = {}) {
  let rebuilds = 0;
  let alerts = 0;
  const store = memoryStore();
  const server = createApp({
    store: { async insert() { return 1; }, async setEmailStatus() {} },
    mailer: { async sendAlert() {}, async sendAutoReply() {} },
    admin: { users: {} as AdminStore, leads: {} as LeadAdminStore },
    careers: {
      store,
      mailer: { async sendApplicationAlert() { alerts++; if (opts.mailFails) throw new Error('mail down'); } },
      rebuild: async () => { rebuilds++; return 'started'; },
      applyLimitMax: 100,
    },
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
  return { call, store, rebuilds: () => rebuilds, alerts: () => alerts, close: () => server.close() };
}

const role = { title: 'Frontend Developer', descriptionMd: '## About the role\n\nBuild **web** apps.', location: 'Chennai' };
const applicant = {
  roleSlug: 'frontend-developer', name: 'Test Person', email: 'test@example.com', phone: '+91 98765 43210',
  resumeUrl: 'https://drive.example.com/resume', message: 'Hello',
};

test('admin career routes need a token', async () => {
  const t = setup();
  assert.equal((await t.call('/admin/careers/roles', { auth: false })).status, 401);
  assert.equal((await t.call('/admin/careers/applications', { auth: false })).status, 401);
  assert.equal((await t.call('/admin/careers/roles', { method: 'POST', body: role, auth: false })).status, 401);
  t.close();
});

test('draft role is hidden and takes no applications', async () => {
  const t = setup();
  const res = await t.call('/admin/careers/roles', { method: 'POST', body: role });
  assert.equal(res.status, 201);
  const body = (await res.json()) as { data: Role; siteUpdate: string };
  assert.equal(body.data.slug, 'frontend-developer');
  assert.equal(body.siteUpdate, 'not-needed');
  assert.equal(((await (await t.call('/careers/roles', { auth: false })).json()) as { data: unknown[] }).data.length, 0);
  assert.equal((await t.call('/careers/roles/frontend-developer', { auth: false })).status, 404);
  assert.equal((await t.call('/careers/applications', { method: 'POST', body: applicant, auth: false })).status, 404);
  assert.equal(t.rebuilds(), 0);
  t.close();
});

test('open role is public, takes an application, and closing it rebuilds', async () => {
  const t = setup();
  const created = (await (await t.call('/admin/careers/roles', { method: 'POST', body: { ...role, status: 'open' } })).json()) as
    { data: Role; siteUpdate: string };
  assert.equal(created.siteUpdate, 'started');
  const one = (await (await t.call('/careers/roles/frontend-developer', { auth: false })).json()) as { data: Record<string, unknown> };
  assert.match(String(one.data.descriptionHtml), /<strong>web<\/strong>/);
  assert.equal(one.data.descriptionMd, undefined);

  const apply = await t.call('/careers/applications', { method: 'POST', body: applicant, auth: false });
  assert.equal(apply.status, 201);
  assert.equal(t.alerts(), 1);
  assert.equal(t.store.apps.length, 1);
  assert.equal(t.store.apps[0]?.roleTitle, 'Frontend Developer');

  const list = (await (await t.call('/admin/careers/applications')).json()) as { data: Application[]; pagination: { total: number } };
  assert.equal(list.pagination.total, 1);
  const upd = await t.call(`/admin/careers/applications/${list.data[0]?.id}`, { method: 'PATCH', body: { status: 'shortlisted', notes: 'Good portfolio' } });
  assert.equal(upd.status, 200);
  assert.equal(t.store.apps[0]?.status, 'shortlisted');
  assert.equal(t.store.apps[0]?.notes, 'Good portfolio');
  assert.equal((await t.call(`/admin/careers/applications/${list.data[0]?.id}`, { method: 'PATCH', body: { status: 'bogus' } })).status, 400);

  const close = await t.call(`/admin/careers/roles/${created.data.id}/status`, { method: 'PATCH', body: { status: 'closed' } });
  assert.equal(((await close.json()) as { siteUpdate: string }).siteUpdate, 'started');
  assert.equal(t.rebuilds(), 2);
  assert.equal((await t.call('/careers/applications', { method: 'POST', body: applicant, auth: false })).status, 404);
  t.close();
});

test('application validation, honeypot and failed alert email', async () => {
  const t = setup({ mailFails: true });
  await t.call('/admin/careers/roles', { method: 'POST', body: { ...role, status: 'open' } });
  const bad = await t.call('/careers/applications', {
    method: 'POST', auth: false, body: { ...applicant, email: 'nope', resumeUrl: 'javascript:alert(1)', phone: 'abc' },
  });
  assert.equal(bad.status, 400);
  const fields = ((await bad.json()) as { fields: Record<string, string> }).fields;
  assert.ok(fields.email && fields.resumeUrl && fields.phone);

  const bot = await t.call('/careers/applications', { method: 'POST', auth: false, body: { ...applicant, website: 'spam' } });
  assert.equal(bot.status, 201);
  assert.equal(t.store.apps.length, 0);

  const ok = await t.call('/careers/applications', { method: 'POST', auth: false, body: applicant });
  assert.equal(ok.status, 201);
  assert.equal(t.store.apps[0]?.alertError, 'mail down');
  t.close();
});

test('duplicate role slug is rejected and deleting a role keeps applications', async () => {
  const t = setup();
  const created = (await (await t.call('/admin/careers/roles', { method: 'POST', body: { ...role, status: 'open' } })).json()) as { data: Role };
  assert.equal((await t.call('/admin/careers/roles', { method: 'POST', body: role })).status, 409);
  await t.call('/careers/applications', { method: 'POST', auth: false, body: applicant });
  const del = await t.call(`/admin/careers/roles/${created.data.id}`, { method: 'DELETE' });
  assert.equal(del.status, 200);
  assert.equal(t.store.apps.length, 1);
  assert.equal(t.store.apps[0]?.roleId, null);
  t.close();
});
