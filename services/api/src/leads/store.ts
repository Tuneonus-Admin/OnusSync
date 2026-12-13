import { createHash } from 'node:crypto';
import { sql } from '../db';
import { config } from '../config';
import type { LeadInput } from './schema';

export interface LeadStore {
  insert(lead: LeadInput, meta: { ip: string; userAgent: string }): Promise<number>;
  // off = turned off in Settings > Email, so not sent.
  setEmailStatus(id: number, kind: 'alert' | 'autoreply', error: string | null, off?: boolean): Promise<void>;
}

// Only a salted hash of the IP is stored, never the raw address.
export function hashIp(ip: string): string {
  return createHash('sha256').update(`${config.ipHashSalt}:${ip}`).digest('hex');
}

export const neonLeadStore: LeadStore = {
  async insert(lead, meta) {
    const base = [lead.name, lead.email, lead.countryCode, lead.phone, lead.message, lead.source ?? null,
      lead.pagePath ?? null, hashIp(meta.ip), meta.userAgent.slice(0, 300)];
    try {
      const rows = (await sql.query(
        `INSERT INTO leads (name, email, phone_country_code, phone, message, source, page_path, ip_hash, user_agent, service, found_us)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id`,
        [...base, lead.service || null, lead.foundUs || null],
      )) as { id: number }[];
      return rows[0]!.id;
    } catch (error) {
      // 42703 = column missing (migration 005 not applied yet). Save the lead without the new fields.
      if ((error as { code?: string }).code !== '42703') throw error;
      const rows = (await sql.query(
        `INSERT INTO leads (name, email, phone_country_code, phone, message, source, page_path, ip_hash, user_agent)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
        base,
      )) as { id: number }[];
      return rows[0]!.id;
    }
  },
  async setEmailStatus(id, kind, error, off) {
    const status = error ? 'failed' : off ? 'off' : 'sent';
    const text = error ? error.slice(0, 500) : null;
    if (kind === 'alert') {
      await sql.query('UPDATE leads SET alert_status=$1, alert_error=$2 WHERE id=$3', [status, text, id]);
    } else {
      await sql.query('UPDATE leads SET autoreply_status=$1, autoreply_error=$2 WHERE id=$3', [status, text, id]);
    }
  },
};
