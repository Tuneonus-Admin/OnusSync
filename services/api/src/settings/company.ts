import { z } from 'zod';
import { sql } from '../db';

// Business details printed on invoices. One row. Empty fields are left off the PDF.
export const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD', 'AUD', 'CAD'] as const;
export type Currency = (typeof CURRENCIES)[number];

export interface CompanySettings {
  name: string; address: string; email: string; phone: string; website: string; gstin: string; pan: string;
  sacCode: string; bankDetails: string; invoicePrefix: string; defaultCurrency: Currency; defaultTaxLabel: string;
  defaultTaxPercent: number; defaultNotes: string; updatedAt?: string;
}

// Used until the migration runs. No address, tax ids or bank details are invented: the admin fills them in.
export const COMPANY_DEFAULTS: CompanySettings = {
  name: 'TuneOnus', address: '', email: '', phone: '', website: 'www.tuneonus.com', gstin: '', pan: '', sacCode: '',
  bankDetails: '', invoicePrefix: 'INV', defaultCurrency: 'INR', defaultTaxLabel: 'GST', defaultTaxPercent: 18, defaultNotes: '',
};

const t = (max: number) => z.string().trim().max(max).default('');
export const companySchema = z.object({
  name: z.string().trim().min(1, 'Please add the business name.').max(150),
  address: t(500),
  email: t(254).refine((v) => !v || z.email().safeParse(v).success, 'Please enter a valid email.'),
  phone: t(30),
  website: t(200),
  gstin: t(20).transform((v) => v.toUpperCase()),
  pan: t(20).transform((v) => v.toUpperCase()),
  sacCode: t(20),
  bankDetails: t(1000),
  invoicePrefix: z.string().trim().min(1, 'Please add a prefix.').max(12).regex(/^[A-Za-z0-9-]+$/, 'Letters, numbers and dashes only.'),
  defaultCurrency: z.enum(CURRENCIES),
  defaultTaxLabel: t(30),
  defaultTaxPercent: z.coerce.number().min(0).max(100),
  defaultNotes: t(2000),
});

export interface CompanyStore {
  get(): Promise<CompanySettings>;
  save(c: CompanySettings): Promise<CompanySettings>;
}

type Row = {
  name: string; address: string; email: string; phone: string; website: string; gstin: string; pan: string; sac_code: string;
  bank_details: string; invoice_prefix: string; default_currency: Currency; default_tax_label: string;
  default_tax_percent: string | number; default_notes: string; updated_at: string;
};
const toCompany = (r: Row): CompanySettings => ({
  name: r.name, address: r.address, email: r.email, phone: r.phone, website: r.website, gstin: r.gstin, pan: r.pan,
  sacCode: r.sac_code, bankDetails: r.bank_details, invoicePrefix: r.invoice_prefix, defaultCurrency: r.default_currency,
  defaultTaxLabel: r.default_tax_label, defaultTaxPercent: Number(r.default_tax_percent), defaultNotes: r.default_notes,
  updatedAt: r.updated_at,
});

export const neonCompanyStore: CompanyStore = {
  async get() {
    const rows = (await sql.query('SELECT * FROM company_settings WHERE id = 1')) as Row[];
    return rows[0] ? toCompany(rows[0]) : COMPANY_DEFAULTS;
  },
  async save(c) {
    const rows = (await sql.query(
      `INSERT INTO company_settings (id, name, address, email, phone, website, gstin, pan, sac_code, bank_details, invoice_prefix,
        default_currency, default_tax_label, default_tax_percent, default_notes)
       VALUES (1,$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
       ON CONFLICT (id) DO UPDATE SET name=$1, address=$2, email=$3, phone=$4, website=$5, gstin=$6, pan=$7, sac_code=$8,
        bank_details=$9, invoice_prefix=$10, default_currency=$11, default_tax_label=$12, default_tax_percent=$13,
        default_notes=$14, updated_at=now()
       RETURNING *`,
      [c.name, c.address, c.email, c.phone, c.website, c.gstin, c.pan, c.sacCode, c.bankDetails, c.invoicePrefix,
        c.defaultCurrency, c.defaultTaxLabel, c.defaultTaxPercent, c.defaultNotes])) as Row[];
    return toCompany(rows[0] as Row);
  },
};
