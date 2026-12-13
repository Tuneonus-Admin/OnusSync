"use client";

import { useState } from "react";
import { Eye, RotateCcw, Save } from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";
import { ApiError } from "@/lib/api";
import { fillSample, useEmailSettings, useResetTemplate, useSaveTemplate, type EmailTemplate, type TemplateForm } from "@/lib/settings";
import blog from "@/features/blog/blog.module.css";
import styles from "./settings.module.css";

export default function EmailSettings() {
  const { data, isLoading, error, refetch } = useEmailSettings();

  if (isLoading) return <div className={blog.state}><div className="spinner" role="status" aria-label="Loading" /></div>;
  if (error || !data) {
    return (
      <div className={blog.state}>
        <p className="error-box">{error?.message ?? "Could not load email settings."}</p>
        <button type="button" className="btn" onClick={() => refetch()}>Try again</button>
      </div>
    );
  }

  return (
    <div className={styles.stack}>
      <section className={`card ${styles.info}`}>
        <span><span className="label">Sent from</span>{data.from}</span>
        <span>
          <span className="label">Email service</span>
          {data.emailConfigured ? <span className="badge badge-3">Connected</span> : <span className="badge badge-0">RESEND_API_KEY not set</span>}
        </span>
        <span className="muted">The sender address and the email key are set on the server (MAIL_FROM, RESEND_API_KEY), not here.</span>
      </section>
      {!data.migrated && <p className="error-box">Run the database migration (004) before saving changes. Until then the default texts are used.</p>}
      {data.templates.map((t) => <TemplateCard key={`${t.key}-${t.updatedAt ?? "default"}`} template={t} />)}
    </div>
  );
}

function TemplateCard({ template: t }: { template: EmailTemplate }) {
  const save = useSaveTemplate();
  const reset = useResetTemplate();
  const [form, setForm] = useState<TemplateForm>({ enabled: t.enabled, subject: t.subject, body: t.body, recipients: t.recipients });
  const [fields, setFields] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [preview, setPreview] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const dirty = form.enabled !== t.enabled || form.subject !== t.subject || form.body !== t.body || form.recipients !== t.recipients;

  const set = <K extends keyof TemplateForm>(k: K, v: TemplateForm[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setFields((x) => ({ ...x, [k]: "" }));
  };
  const err = (k: string) => (fields[k] ? <span className={blog.fieldError}>{fields[k]}</span> : null);

  return (
    <form className={`card ${styles.stack}`} onSubmit={(e) => {
      e.preventDefault();
      setNotice("");
      save.mutate({ key: t.key, form }, {
        onSuccess: () => setNotice("Saved. New emails use this text."),
        onError: (e) => { setNotice(e.message); if (e instanceof ApiError && e.fields) setFields(e.fields); },
      });
    }}>
      <div className={styles.cardHead}>
        <h2>{t.label}</h2>
        {t.isDefault ? <span className="badge badge-1">Default text</span> : <span className="muted">Edited by {t.updatedBy ?? "admin"}</span>}
        <label className={styles.toggle}>
          <input type="checkbox" checked={form.enabled} onChange={(e) => set("enabled", e.target.checked)} />
          {form.enabled ? "On" : "Off"}
        </label>
      </div>
      <p className="muted">{t.description}{!form.enabled && t.key !== "invoice_email" ? " While off, this email is not sent." : ""}</p>

      {t.isAlert && (
        <label className={blog.field}>
          <span className="label">Send to</span>
          <input className="input" value={form.recipients} maxLength={1000} placeholder={t.defaultRecipients}
            onChange={(e) => set("recipients", e.target.value)} />
          <span className="muted">Comma separated, up to 10. Left empty, it goes to {t.defaultRecipients || "the server default"}.</span>
          {err("recipients")}
        </label>
      )}
      <label className={blog.field}>
        <span className="label">Subject</span>
        <input className="input" value={form.subject} maxLength={200} required onChange={(e) => set("subject", e.target.value)} />
        {err("subject")}
      </label>
      <label className={blog.field}>
        <span className="label">Email text</span>
        <textarea className="input" rows={8} value={form.body} maxLength={10000} required onChange={(e) => set("body", e.target.value)} />
        {err("body")}
      </label>
      <div className={styles.placeholders}>
        <span className="muted">Placeholders:</span>
        {t.placeholders.map((p) => <code key={p} className={styles.code}>{`{{${p}}}`}</code>)}
      </div>
      {preview && (
        <div className={styles.mailPreview}>
          <strong>{fillSample(form.subject)}</strong>
          {fillSample(form.body)}
        </div>
      )}
      {notice && <p className={blog.notice} role="status">{notice}</p>}
      <div className={styles.footer}>
        <button type="button" className="btn" onClick={() => setPreview((v) => !v)}><Eye size={18} /> {preview ? "Hide preview" : "Preview"}</button>
        {!t.isDefault && (
          <button type="button" className="btn" disabled={reset.isPending} onClick={() => setConfirmReset(true)}>
            <RotateCcw size={18} /> Use default
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={save.isPending || !dirty}><Save size={18} /> Save</button>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Go back to the default text?"
        message={`Your changes to "${t.label}" will be removed and the built-in text and settings are used again.`}
        confirmLabel="Use default"
        busy={reset.isPending}
        onConfirm={() => reset.mutate(t.key, {
          onSettled: () => setConfirmReset(false),
          onError: (e) => setNotice(e.message),
        })}
        onCancel={() => setConfirmReset(false)}
      />
    </form>
  );
}
