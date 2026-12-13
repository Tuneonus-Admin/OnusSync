"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Download, Mail, Plus, Save, Trash2 } from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";
import { ApiError } from "@/lib/api";
import {
  INVOICE_STATUSES, addDays, computeTotals, downloadInvoicePdf, invoiceStatus, money, todayIso, useEmailInvoice, useInvoice,
  useSaveInvoice, type Invoice, type InvoiceForm, type InvoiceItem,
} from "@/lib/invoices";
import { CURRENCIES, useCompany, type Company } from "@/lib/settings";
import blog from "@/features/blog/blog.module.css";
import styles from "@/features/settings/settings.module.css";

const EMPTY_ITEM: InvoiceItem = { description: "", details: "", quantity: 1, rate: 0 };

const fromCompany = (c: Company | undefined): InvoiceForm => {
  const today = todayIso();
  return {
    issueDate: today, dueDate: addDays(today, 15), clientName: "", clientBusiness: "", clientEmail: "", clientPhone: "",
    clientAddress: "", clientGstin: "", currency: c?.defaultCurrency ?? "INR", items: [{ ...EMPTY_ITEM }],
    taxLabel: c?.defaultTaxLabel ?? "GST", taxPercent: c?.defaultTaxPercent ?? 18, discountType: "amount", discountValue: 0,
    notes: c?.defaultNotes ?? "", status: "draft",
  };
};

const toForm = (i: Invoice): InvoiceForm => ({
  issueDate: i.issueDate, dueDate: i.dueDate ?? "", clientName: i.clientName, clientBusiness: i.clientBusiness ?? "",
  clientEmail: i.clientEmail ?? "", clientPhone: i.clientPhone ?? "", clientAddress: i.clientAddress ?? "",
  clientGstin: i.clientGstin ?? "", currency: i.currency, items: i.items.map((x) => ({ ...EMPTY_ITEM, ...x })),
  taxLabel: i.taxLabel, taxPercent: i.taxPercent, discountType: i.discountType, discountValue: i.discountValue,
  notes: i.notes ?? "", status: i.status,
});

export default function InvoiceEditor({ id }: { id: number | null }) {
  const router = useRouter();
  const { data: invoice, isLoading, error } = useInvoice(id);
  const company = useCompany();
  const save = useSaveInvoice(id);
  const email = useEmailInvoice();
  const [form, setForm] = useState<InvoiceForm | null>(null);
  const [saved, setSaved] = useState<string>("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [confirmEmail, setConfirmEmail] = useState(false);

  // Fill the form once: from the invoice when editing, from the business defaults when new.
  if (!form) {
    if (id && invoice) { const f = toForm(invoice); setForm(f); setSaved(JSON.stringify(f)); }
    if (!id && !company.isLoading) setForm(fromCompany(company.data));
  }

  if ((id && isLoading) || !form) {
    if (id && error) return <p className="error-box">{error.message}</p>;
    return <div className={blog.state}><div className="spinner" role="status" aria-label="Loading" /></div>;
  }

  const dirty = JSON.stringify(form) !== saved;
  const totals = computeTotals(form);
  const st = invoiceStatus(invoice?.status ?? form.status);
  const set = <K extends keyof InvoiceForm>(k: K, v: InvoiceForm[K]) => {
    setForm((f) => (f ? { ...f, [k]: v } : f));
    setFields((x) => ({ ...x, [k]: "" }));
  };
  const setItem = (i: number, patch: Partial<InvoiceItem>) =>
    set("items", form.items.map((it, n) => (n === i ? { ...it, ...patch } : it)));
  const err = (k: string) => (fields[k] ? <span className={blog.fieldError}>{fields[k]}</span> : null);
  const text = (k: keyof InvoiceForm, label: string, max: number, type = "text") => (
    <label className={blog.field}>
      <span className="label">{label}</span>
      <input className="input" type={type} value={String(form[k])} maxLength={max} onChange={(e) => set(k, e.target.value as never)} />
      {err(k)}
    </label>
  );

  function submit() {
    if (!form) return;
    setNotice("");
    save.mutate(form, {
      onSuccess: (inv) => {
        const f = toForm(inv);
        setForm(f);
        setSaved(JSON.stringify(f));
        setFields({});
        setNotice(id ? "Saved." : `Invoice ${inv.number} created.`);
        if (!id) router.replace(`/invoices/${inv.id}`);
      },
      onError: (e) => {
        setNotice(e.message);
        if (e instanceof ApiError && e.fields) setFields(e.fields);
      },
    });
  }

  return (
    <form className={blog.editor} onSubmit={(e) => { e.preventDefault(); submit(); }}>
      <div className={blog.editorTop}>
        <Link href="/invoices" className="btn"><ArrowLeft size={18} /> All invoices</Link>
        <strong>{invoice?.number ?? "New invoice"}</strong>
        {invoice && <span className={`badge ${st.badge}`}>{st.label}</span>}
        <div className={blog.actions}>
          {invoice && (
            <>
              <button type="button" className="btn" disabled={dirty} title={dirty ? "Save first" : undefined}
                onClick={() => downloadInvoicePdf(invoice).catch((e: Error) => setNotice(e.message))}>
                <Download size={18} /> PDF
              </button>
              <button type="button" className="btn" disabled={dirty || !invoice.clientEmail || email.isPending}
                title={dirty ? "Save first" : !invoice.clientEmail ? "Add the client email first" : undefined}
                onClick={() => setConfirmEmail(true)}>
                <Mail size={18} /> Email
              </button>
            </>
          )}
          <button type="submit" className="btn btn-primary" disabled={save.isPending || (!!id && !dirty)}>
            <Save size={18} /> {id ? "Save" : "Create invoice"}
          </button>
        </div>
      </div>

      {notice && <p className={blog.notice} role="status">{notice}</p>}
      {dirty && invoice && <p className="muted">Unsaved changes. Save before you download or email.</p>}

      <div className={blog.editorGrid}>
        <div className={blog.main}>
          <section className={`card ${styles.stack}`}>
            <h2>Bill to</h2>
            <div className={styles.grid2}>
              {text("clientName", "Client name", 150)}
              {text("clientBusiness", "Business name", 150)}
              {text("clientEmail", "Email", 254, "email")}
              {text("clientPhone", "Phone", 30, "tel")}
            </div>
            <label className={blog.field}>
              <span className="label">Address</span>
              <textarea className="input" rows={3} value={form.clientAddress} maxLength={500} onChange={(e) => set("clientAddress", e.target.value)} />
              {err("clientAddress")}
            </label>
            {text("clientGstin", "Client GSTIN (optional)", 20)}
          </section>

          <section className={`card ${styles.stack}`}>
            <h2>Items</h2>
            <div className={styles.items}>
              <div className={`${styles.itemRow} ${styles.itemHead} label`}>
                <span>Description</span><span className={styles.right}>Qty</span><span className={styles.right}>Rate</span>
                <span className={styles.right}>Amount</span><span />
              </div>
              {form.items.map((it, i) => (
                <div key={i} className={styles.itemRow}>
                  <div className={styles.itemDesc}>
                    <input className="input" placeholder="Description" aria-label={`Item ${i + 1} description`} value={it.description}
                      maxLength={200} onChange={(e) => setItem(i, { description: e.target.value })} />
                    <input className="input" placeholder="Details (optional)" aria-label={`Item ${i + 1} details`} value={it.details}
                      maxLength={500} onChange={(e) => setItem(i, { details: e.target.value })} />
                  </div>
                  <input className={`input ${styles.right}`} type="number" min={0.01} step="any" aria-label={`Item ${i + 1} quantity`}
                    value={it.quantity} onChange={(e) => setItem(i, { quantity: Number(e.target.value) })} />
                  <input className={`input ${styles.right}`} type="number" min={0} step="0.01" aria-label={`Item ${i + 1} rate`}
                    value={it.rate} onChange={(e) => setItem(i, { rate: Number(e.target.value) })} />
                  <span className={styles.amount}>{money(computeTotals({ ...form, items: [it], discountValue: 0, taxPercent: 0 }).subtotal, form.currency)}</span>
                  <button type="button" className="btn btn-icon" aria-label={`Remove item ${i + 1}`} title="Remove"
                    disabled={form.items.length === 1} onClick={() => set("items", form.items.filter((_, n) => n !== i))}>
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
            {err("items")}
            <div>
              <button type="button" className="btn" disabled={form.items.length >= 100}
                onClick={() => set("items", [...form.items, { ...EMPTY_ITEM }])}><Plus size={18} /> Add item</button>
            </div>
          </section>

          <section className={`card ${styles.stack}`}>
            <label className={blog.field}>
              <span className="label">Notes (printed on the invoice)</span>
              <textarea className="input" rows={3} value={form.notes} maxLength={2000} onChange={(e) => set("notes", e.target.value)} />
              {err("notes")}
            </label>
          </section>
        </div>

        <aside className={`card ${blog.side}`}>
          {text("issueDate", "Invoice date", 10, "date")}
          {text("dueDate", "Due date", 10, "date")}
          <label className={blog.field}>
            <span className="label">Status</span>
            <select className="input" value={form.status} onChange={(e) => set("status", e.target.value as InvoiceForm["status"])}>
              {INVOICE_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </label>
          <label className={blog.field}>
            <span className="label">Currency</span>
            <select className="input" value={form.currency} onChange={(e) => set("currency", e.target.value as InvoiceForm["currency"])}>
              {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <div className={styles.inline}>
            <label className={blog.field}>
              <span className="label">Tax name</span>
              <input className="input" list="tax-labels" value={form.taxLabel} maxLength={30} onChange={(e) => set("taxLabel", e.target.value)} />
              <datalist id="tax-labels">{["GST", "IGST", "CGST + SGST", "VAT"].map((o) => <option key={o} value={o} />)}</datalist>
            </label>
            <label className={blog.field}>
              <span className="label">Tax %</span>
              <input className="input" type="number" min={0} max={100} step="0.01" value={form.taxPercent}
                onChange={(e) => set("taxPercent", Number(e.target.value))} />
            </label>
          </div>
          <div className={styles.inline}>
            <label className={blog.field}>
              <span className="label">Discount</span>
              <select className="input" value={form.discountType} onChange={(e) => set("discountType", e.target.value as InvoiceForm["discountType"])}>
                <option value="amount">Amount</option>
                <option value="percent">Percent</option>
              </select>
            </label>
            <label className={blog.field}>
              <span className="label">{form.discountType === "percent" ? "%" : form.currency}</span>
              <input className="input" type="number" min={0} step="0.01" value={form.discountValue}
                onChange={(e) => set("discountValue", Number(e.target.value))} />
            </label>
          </div>
          {err("discountValue")}

          <div className={styles.totals}>
            <div className={styles.totalRow}><span className="muted">Subtotal</span><span>{money(totals.subtotal, form.currency)}</span></div>
            {totals.discount > 0 && (
              <div className={styles.totalRow}><span className="muted">Discount</span><span>- {money(totals.discount, form.currency)}</span></div>
            )}
            {form.taxPercent > 0 && (
              <div className={styles.totalRow}><span className="muted">{form.taxLabel || "Tax"} ({form.taxPercent}%)</span><span>{money(totals.tax, form.currency)}</span></div>
            )}
            <div className={`${styles.totalRow} ${styles.grand}`}><span>Total</span><span>{money(totals.total, form.currency)}</span></div>
          </div>
          <span className="muted">Business details on the PDF come from <Link href="/settings/company" className={blog.titleLink}>Settings</Link>.</span>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmEmail}
        title="Email this invoice?"
        message={`${invoice?.number ?? ""} goes to ${invoice?.clientEmail ?? ""} with the PDF attached.${invoice?.status === "draft" ? " It will be marked as sent." : ""}`}
        confirmLabel="Send email"
        busy={email.isPending}
        onConfirm={() => invoice && email.mutate(invoice.id, {
          onSuccess: (r) => {
            const f = toForm(r.data);
            setForm(f);
            setSaved(JSON.stringify(f));
            setNotice(r.message);
            setConfirmEmail(false);
          },
          onError: (e) => { setNotice(e.message); setConfirmEmail(false); },
        })}
        onCancel={() => setConfirmEmail(false)}
      />
    </form>
  );
}
