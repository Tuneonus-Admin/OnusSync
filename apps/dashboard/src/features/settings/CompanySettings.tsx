"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { ApiError } from "@/lib/api";
import { CURRENCIES, useCompany, useSaveCompany, type Company } from "@/lib/settings";
import blog from "@/features/blog/blog.module.css";
import styles from "./settings.module.css";

export default function CompanySettings() {
  const { data, isLoading, error } = useCompany();
  if (isLoading) return <div className={blog.state}><div className="spinner" role="status" aria-label="Loading" /></div>;
  if (error || !data) return <p className="error-box">{error?.message ?? "Could not load business details."}</p>;
  return <CompanyForm initial={data} />;
}

function CompanyForm({ initial }: { initial: Company }) {
  const save = useSaveCompany();
  const [form, setForm] = useState<Company>(initial);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");

  const set = <K extends keyof Company>(k: K, v: Company[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setFields((x) => ({ ...x, [k]: "" }));
  };
  const err = (k: string) => (fields[k] ? <span className={blog.fieldError}>{fields[k]}</span> : null);
  const input = (k: keyof Company, label: string, max: number, hint?: string) => (
    <label className={blog.field}>
      <span className="label">{label}</span>
      <input className="input" value={String(form[k])} maxLength={max} onChange={(e) => set(k, e.target.value as never)} />
      {hint && <span className="muted">{hint}</span>}
      {err(k)}
    </label>
  );
  const area = (k: keyof Company, label: string, max: number, hint?: string) => (
    <label className={blog.field}>
      <span className="label">{label}</span>
      <textarea className="input" rows={4} value={String(form[k])} maxLength={max} onChange={(e) => set(k, e.target.value as never)} />
      {hint && <span className="muted">{hint}</span>}
      {err(k)}
    </label>
  );

  return (
    <form className={styles.stack} onSubmit={(e) => {
      e.preventDefault();
      setNotice("");
      save.mutate(form, {
        onSuccess: (c) => { setForm(c); setNotice("Saved. New PDFs use these details."); },
        onError: (e) => { setNotice(e.message); if (e instanceof ApiError && e.fields) setFields(e.fields); },
      });
    }}>
      <p className="muted">Printed on every invoice PDF. Empty fields are left off the invoice.</p>
      <section className={`card ${styles.stack}`}>
        <h2>Business</h2>
        <div className={styles.grid2}>
          {input("name", "Business name", 150)}
          {input("website", "Website", 200)}
          {input("email", "Email (client replies go here)", 254)}
          {input("phone", "Phone", 30)}
        </div>
        {area("address", "Address", 500)}
        <div className={styles.grid3}>
          {input("gstin", "GSTIN", 20)}
          {input("pan", "PAN", 20)}
          {input("sacCode", "SAC code", 20)}
        </div>
      </section>

      <section className={`card ${styles.stack}`}>
        <h2>Invoice defaults</h2>
        <div className={styles.grid2}>
          {input("invoicePrefix", "Number prefix", 12, `Numbers look like ${form.invoicePrefix || "INV"}/2026-27/0001`)}
          <label className={blog.field}>
            <span className="label">Currency</span>
            <select className="input" value={form.defaultCurrency} onChange={(e) => set("defaultCurrency", e.target.value as Company["defaultCurrency"])}>
              {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          {input("defaultTaxLabel", "Tax name", 30, "For example GST, IGST or CGST + SGST (split in half on the PDF)")}
          <label className={blog.field}>
            <span className="label">Tax %</span>
            <input className="input" type="number" min={0} max={100} step="0.01" value={form.defaultTaxPercent}
              onChange={(e) => set("defaultTaxPercent", Number(e.target.value))} />
            {err("defaultTaxPercent")}
          </label>
        </div>
        {area("bankDetails", "Payment details", 1000, "Bank name, account, IFSC, UPI: as you want them printed.")}
        {area("defaultNotes", "Default notes for new invoices", 2000)}
      </section>

      {notice && <p className={blog.notice} role="status">{notice}</p>}
      <div className={styles.footer}>
        <button type="submit" className="btn btn-primary" disabled={save.isPending}><Save size={18} /> Save</button>
      </div>
    </form>
  );
}
