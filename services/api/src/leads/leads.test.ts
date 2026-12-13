import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { createApp } from '../app';
import type { LeadStore } from './store';
import type { Mailer } from './email';

const valid = {
  name: 'Asha K', email: 'asha@example.com', countryCode: '+91', phone: '98765 43210',
  message: 'We need a mobile app for our shop.', website: '',
};

function setup(opts: { failAlert?: boolean; max?: number } = {}) {
  const saved: unknown[] = [];
  const statuses: Record<string, string | null> = {};
  const store: LeadStore = {
    async insert(lead) { saved.push(lead); return saved.length; },
    async setEmailStatus(_id, kind, error) { statuses[kind] = error; },
  };
  const mailer: Mailer = {
    async sendAlert() { if (opts.failAlert) throw new Error('resend down'); },
    async sendAutoReply() {},
  };
  const server = createApp({ store, mailer, rateLimitMax: opts.max }).listen(0);
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/leads`;
  const post = (body: unknown) =>
    fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  return { saved, statuses, post, close: () => server.close() };
}

test('valid lead is saved and normalised', async () => {
  const t = setup();
  const res = await t.post(valid);
  assert.equal(res.status, 201);
  assert.equal((t.saved[0] as { phone: string }).phone, '9876543210');
  assert.equal(t.statuses.alert, null);
  t.close();
});

test('missing phone is rejected with field errors', async () => {
  const t = setup();
  const res = await t.post({ ...valid, phone: '' });
  assert.equal(res.status, 400);
  assert.ok(((await res.json()) as { fields: Record<string, string> }).fields.phone);
  assert.equal(t.saved.length, 0);
  t.close();
});

test('honeypot hit returns success but saves nothing', async () => {
  const t = setup();
  const res = await t.post({ ...valid, website: 'http://spam.example' });
  assert.equal(res.status, 201);
  assert.equal(t.saved.length, 0);
  t.close();
});

test('email failure is recorded on the lead, visitor still succeeds', async () => {
  const t = setup({ failAlert: true });
  const res = await t.post(valid);
  assert.equal(res.status, 201);
  assert.equal(t.statuses.alert, 'resend down');
  t.close();
});

test('rate limit blocks the 6th request in the window', async () => {
  const t = setup({ max: 5 });
  for (let i = 0; i < 5; i++) assert.equal((await t.post(valid)).status, 201);
  assert.equal((await t.post(valid)).status, 429);
  t.close();
});

test('service and how-found are saved when sent', async () => {
  const t = setup();
  const res = await t.post({ ...valid, service: 'Web Development', foundUs: 'Google search', source: 'contact-page' });
  assert.equal(res.status, 201);
  const lead = t.saved[0] as { service?: string; foundUs?: string; source?: string };
  assert.equal(lead.service, 'Web Development');
  assert.equal(lead.foundUs, 'Google search');
  assert.equal(lead.source, 'contact-page');
  t.close();
});
