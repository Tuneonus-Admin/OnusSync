import PDFDocument from 'pdfkit';
import type { CompanySettings } from '../settings/company';
import type { Invoice } from './store';

// Invoice PDF made with pdfkit (MIT). Built-in Helvetica, so text should use Latin letters.
// Colors mirror the TuneOnus theme tokens (--primary-color, --secondary-color, --text-muted, --border-color light).
const COLOR = { text: '#0B1220', accent: '#2563EB', muted: '#4b5563', border: '#e5e7eb', soft: '#f3f4f6' };

const num = (amount: number, currency: string) =>
  new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
export const formatMoney = (amount: number, currency: string) => `${currency} ${num(amount, currency)}`;

export function formatDay(iso: string | null) {
  if (!iso) return '-';
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

const qty = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));
export const invoiceFileName = (number: string) => `Invoice-${number.replace(/[^A-Za-z0-9-]+/g, '-')}.pdf`;

export function renderInvoicePdf(inv: Invoice, co: CompanySettings): Promise<Buffer> {
  const doc = new PDFDocument({ size: 'A4', margin: 48, info: { Title: `Invoice ${inv.number}`, Author: co.name } });
  const chunks: Buffer[] = [];
  doc.on('data', (c: Buffer) => chunks.push(c));
  const done = new Promise<Buffer>((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });

  const left = doc.page.margins.left;
  const width = doc.page.width - left - doc.page.margins.right;
  const right = left + width;
  const bottom = () => doc.page.height - doc.page.margins.bottom;
  const lines = (...xs: (string | null | undefined)[]) => xs.filter((x) => x && x.trim()).join('\n');

  // Header: business on the left, invoice facts on the right.
  doc.fillColor(COLOR.text).font('Helvetica-Bold').fontSize(18).text(co.name, left, 48, { width: width * 0.55 });
  doc.font('Helvetica').fontSize(9).fillColor(COLOR.muted).text(lines(
    co.address, [co.email, co.phone].filter(Boolean).join('  |  '), co.website,
    co.gstin && `GSTIN: ${co.gstin}`, co.pan && `PAN: ${co.pan}`), { width: width * 0.55 });
  const leftEnd = doc.y;

  doc.font('Helvetica-Bold').fontSize(22).fillColor(COLOR.accent).text('INVOICE', left, 48, { width, align: 'right' });
  doc.font('Helvetica').fontSize(9).fillColor(COLOR.text).text(lines(
    `Invoice no: ${inv.number}`, `Invoice date: ${formatDay(inv.issueDate)}`, inv.dueDate && `Due date: ${formatDay(inv.dueDate)}`,
    inv.status === 'paid' ? 'Status: PAID' : null), { width, align: 'right' });

  let y = Math.max(leftEnd, doc.y) + 18;
  doc.moveTo(left, y).lineTo(right, y).strokeColor(COLOR.border).lineWidth(1).stroke();
  y += 12;

  // Bill to
  doc.font('Helvetica-Bold').fontSize(9).fillColor(COLOR.muted).text('BILL TO', left, y);
  doc.font('Helvetica-Bold').fontSize(11).fillColor(COLOR.text).text(inv.clientName, { width: width * 0.6 });
  doc.font('Helvetica').fontSize(9).fillColor(COLOR.text).text(lines(
    inv.clientBusiness, inv.clientAddress, [inv.clientEmail, inv.clientPhone].filter(Boolean).join('  |  '),
    inv.clientGstin && `GSTIN: ${inv.clientGstin}`), { width: width * 0.6 });
  y = doc.y + 16;

  // Items table
  const col = { no: left + 6, desc: left + 30, qty: left + width * 0.6, rate: left + width * 0.7, amt: left + width * 0.84 };
  const descW = col.qty - col.desc - 8;
  const header = () => {
    doc.rect(left, y, width, 20).fill(COLOR.soft);
    doc.font('Helvetica-Bold').fontSize(8.5).fillColor(COLOR.muted);
    doc.text('#', col.no, y + 6).text('DESCRIPTION', col.desc, y + 6)
      .text('QTY', col.qty, y + 6, { width: col.rate - col.qty - 6, align: 'right' })
      .text('RATE', col.rate, y + 6, { width: col.amt - col.rate - 6, align: 'right' })
      .text('AMOUNT', col.amt, y + 6, { width: right - col.amt - 6, align: 'right' });
    y += 26;
  };
  header();
  inv.items.forEach((it, i) => {
    doc.font('Helvetica').fontSize(9.5);
    const h = doc.heightOfString(it.description, { width: descW })
      + (it.details ? doc.fontSize(8.5).heightOfString(it.details, { width: descW }) + 2 : 0);
    if (y + h + 10 > bottom()) { doc.addPage(); y = doc.page.margins.top; header(); }
    doc.font('Helvetica').fontSize(9.5).fillColor(COLOR.text);
    doc.text(String(i + 1), col.no, y)
      .text(qty(it.quantity), col.qty, y, { width: col.rate - col.qty - 6, align: 'right' })
      .text(num(it.rate, inv.currency), col.rate, y, { width: col.amt - col.rate - 6, align: 'right' })
      .text(num(Math.round(it.quantity * Math.round(it.rate * 100)) / 100, inv.currency), col.amt, y, { width: right - col.amt - 6, align: 'right' });
    doc.text(it.description, col.desc, y, { width: descW });
    if (it.details) doc.fontSize(8.5).fillColor(COLOR.muted).text(it.details, col.desc, doc.y + 2, { width: descW });
    y = Math.max(doc.y, y + 12) + 8;
    doc.moveTo(left, y - 4).lineTo(right, y - 4).strokeColor(COLOR.border).stroke();
  });

  // Totals. A label with "+" (e.g. "CGST + SGST") is split into equal halves.
  const rows: [string, string, boolean?][] = [['Subtotal', formatMoney(inv.subtotal, inv.currency)]];
  if (inv.discountAmount > 0) {
    rows.push([`Discount${inv.discountType === 'percent' ? ` (${inv.discountValue}%)` : ''}`, `- ${formatMoney(inv.discountAmount, inv.currency)}`]);
  }
  if (inv.taxPercent > 0) {
    const parts = inv.taxLabel.split('+').map((s) => s.trim()).filter(Boolean);
    if (parts.length > 1) {
      const each = Math.floor((inv.taxAmount * 100) / parts.length);
      parts.forEach((p, i) => {
        const cents = i === parts.length - 1 ? Math.round(inv.taxAmount * 100) - each * (parts.length - 1) : each;
        rows.push([`${p} (${+(inv.taxPercent / parts.length).toFixed(2)}%)`, formatMoney(cents / 100, inv.currency)]);
      });
    } else {
      rows.push([`${inv.taxLabel || 'Tax'} (${inv.taxPercent}%)`, formatMoney(inv.taxAmount, inv.currency)]);
    }
  }
  rows.push(['Total', formatMoney(inv.total, inv.currency), true]);
  if (y + rows.length * 18 + 20 > bottom()) { doc.addPage(); y = doc.page.margins.top; }
  y += 6;
  const tx = left + width * 0.55;
  for (const [label, value, strong] of rows) {
    if (strong) { doc.rect(tx, y - 4, right - tx, 22).fill(COLOR.soft); }
    doc.font(strong ? 'Helvetica-Bold' : 'Helvetica').fontSize(strong ? 11 : 9.5).fillColor(strong ? COLOR.accent : COLOR.text);
    doc.text(label, tx + 6, y, { width: (right - tx) / 2 });
    doc.text(value, tx, y, { width: right - tx - 6, align: 'right' });
    y += strong ? 24 : 18;
  }

  // Notes, SAC and bank details
  const extras: [string, string][] = [];
  if (co.sacCode) extras.push(['SAC code', co.sacCode]);
  if (inv.notes) extras.push(['Notes', inv.notes]);
  if (co.bankDetails) extras.push(['Payment details', co.bankDetails]);
  y += 10;
  for (const [title, body] of extras) {
    doc.font('Helvetica').fontSize(9);
    const h = doc.heightOfString(body, { width }) + 16;
    if (y + h > bottom()) { doc.addPage(); y = doc.page.margins.top; }
    doc.font('Helvetica-Bold').fontSize(8.5).fillColor(COLOR.muted).text(title.toUpperCase(), left, y);
    doc.font('Helvetica').fontSize(9).fillColor(COLOR.text).text(body, left, doc.y + 2, { width });
    y = doc.y + 12;
  }

  doc.font('Helvetica').fontSize(8).fillColor(COLOR.muted)
    .text('This is a computer generated invoice.', left, Math.min(Math.max(y + 10, bottom() - 24), bottom() - 14), { width, align: 'center', lineBreak: false });
  doc.end();
  return done;
}
