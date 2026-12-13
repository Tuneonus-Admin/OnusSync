import { z } from 'zod';
import { CURRENCIES } from '../settings/company';

export const INVOICE_STATUSES = ['draft', 'sent', 'paid'] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

const text = (max: number) => z.string().trim().max(max);
const optional = (max: number) => text(max).nullable().optional().transform((v) => v || null);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const date = z.string().regex(DATE_RE, 'Please pick a date.');

export const itemSchema = z.object({
  description: text(200).min(1, 'Each item needs a description.'),
  details: text(500).optional().default(''),
  quantity: z.coerce.number().positive('Quantity must be more than 0.').max(1_000_000),
  rate: z.coerce.number().min(0, 'Rate cannot be negative.').max(10_000_000_000),
});
export type InvoiceItem = z.infer<typeof itemSchema>;

export const invoiceSchema = z.object({
  issueDate: date,
  dueDate: date.nullable().optional().or(z.literal('')).transform((v) => v || null),
  clientName: text(150).min(2, 'Please add the client name.'),
  clientBusiness: optional(150),
  clientEmail: optional(254).refine((v) => !v || z.email().safeParse(v).success, 'Please enter a valid email.'),
  clientPhone: optional(30),
  clientAddress: optional(500),
  clientGstin: optional(20).transform((v) => (v ? v.toUpperCase() : v)),
  currency: z.enum(CURRENCIES),
  items: z.array(itemSchema).min(1, 'Please add at least one item.').max(100),
  taxLabel: text(30).default(''),
  taxPercent: z.coerce.number().min(0).max(100).default(0),
  discountType: z.enum(['amount', 'percent']).default('amount'),
  discountValue: z.coerce.number().min(0).max(10_000_000_000).default(0),
  notes: optional(2000),
  status: z.enum(INVOICE_STATUSES).default('draft'),
}).refine((b) => !b.dueDate || b.dueDate >= b.issueDate, { message: 'Due date cannot be before the invoice date.', path: ['dueDate'] })
  .refine((b) => b.discountType !== 'percent' || b.discountValue <= 100, { message: 'Discount % cannot be above 100.', path: ['discountValue'] });
export type InvoiceBody = z.infer<typeof invoiceSchema>;

// Money is worked out in paise/cents (whole numbers) so totals never drift.
const cents = (n: number) => Math.round(n * 100);
export function computeTotals(b: Pick<InvoiceBody, 'items' | 'taxPercent' | 'discountType' | 'discountValue'>) {
  const subtotal = b.items.reduce((s, i) => s + Math.round(i.quantity * cents(i.rate)), 0);
  const discount = Math.min(subtotal, b.discountType === 'percent'
    ? Math.round((subtotal * b.discountValue) / 100) : cents(b.discountValue));
  const tax = Math.round(((subtotal - discount) * b.taxPercent) / 100);
  return { subtotal: subtotal / 100, discountAmount: discount / 100, taxAmount: tax / 100, total: (subtotal - discount + tax) / 100 };
}

// Indian financial year (April to March) of a YYYY-MM-DD date, e.g. 2026-27.
export function financialYear(isoDate: string) {
  const [y, m] = isoDate.split('-').map(Number) as [number, number];
  const start = m >= 4 ? y : y - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
}

export const invoiceNumber = (prefix: string, fy: string, n: number) => `${prefix}/${fy}/${String(n).padStart(4, '0')}`;
