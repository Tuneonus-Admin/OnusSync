"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ExternalLink, Mail, Phone, Trash2, X } from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";
import { formatDateTime } from "@/lib/leads";
import {
  APPLICATION_STATUSES, appStatus, useDeleteApplication, useUpdateApplication,
  type Application, type ApplicationStatus,
} from "@/lib/careers";
import styles from "@/features/leads/LeadDrawer.module.css";

const NOTES_MAX = 5000;
// Only https links are accepted by the API; this keeps the check on the client too.
const safeLink = (url: string | null) => (url && /^https:\/\//i.test(url) ? url : null);

export default function ApplicationDrawer({ app, onClose }: { app: Application; onClose: () => void }) {
  const update = useUpdateApplication();
  const del = useDeleteApplication();
  const [status, setStatus] = useState<ApplicationStatus>(app.status);
  const [notes, setNotes] = useState(app.notes ?? "");
  const [saved, setSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !confirmDelete) onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, confirmDelete]);

  function submit(e: FormEvent) {
    e.preventDefault();
    setSaved(false);
    update.mutate({ id: app.id, status, notes: notes.trim() || null }, { onSuccess: () => setSaved(true) });
  }

  const links = [
    { label: "Resume", url: safeLink(app.resumeUrl) },
    { label: "LinkedIn", url: safeLink(app.linkedinUrl) },
    { label: "Portfolio", url: safeLink(app.portfolioUrl) },
  ].filter((l) => l.url);
  const st = appStatus(app.status);

  return (
    <div className={styles.scrim} onClick={onClose}>
      <aside className={styles.drawer} role="dialog" aria-modal="true" aria-labelledby="app-title" onClick={(e) => e.stopPropagation()}>
        <header className={styles.head}>
          <div>
            <h2 id="app-title">{app.name}</h2>
            <span className={`badge ${st.badge}`}>{st.label}</span> <span className="muted">{app.roleTitle}</span>
          </div>
          <button type="button" className="btn btn-icon" aria-label="Close" onClick={onClose}><X size={18} /></button>
        </header>

        <div className={styles.body}>
          <div className={styles.quick}>
            <a className="btn" href={`mailto:${app.email}`}><Mail size={16} /> {app.email}</a>
            <a className="btn" href={`tel:${app.phone.replace(/[^\d+]/g, "")}`}><Phone size={16} /> {app.phone}</a>
          </div>
          {links.length > 0 && (
            <div className={styles.quick}>
              {links.map((l) => (
                <a key={l.label} className="btn" href={l.url!} target="_blank" rel="noopener noreferrer nofollow">
                  <ExternalLink size={16} /> {l.label}
                </a>
              ))}
            </div>
          )}

          {app.message && (
            <section>
              <h3 className={styles.h3}>Message</h3>
              <p className={styles.message}>{app.message}</p>
            </section>
          )}

          <dl className={styles.meta}>
            <div><dt>Role</dt><dd>{app.roleTitle}{app.roleId === null ? " (role deleted)" : ""}</dd></div>
            <div><dt>Location</dt><dd>{app.location || "-"}</dd></div>
            <div><dt>Experience</dt><dd>{app.experience || "-"}</dd></div>
            <div><dt>Received</dt><dd>{formatDateTime(app.createdAt)}</dd></div>
            <div><dt>Alert email</dt><dd>{app.alertError ? `Failed: ${app.alertError}` : "Sent"}</dd></div>
          </dl>

          <form className={`card ${styles.form}`} onSubmit={submit}>
            <h3 className={styles.h3}>Status and notes</h3>
            <div className={styles.chips} role="radiogroup" aria-label="Status">
              {APPLICATION_STATUSES.map((s) => (
                <button key={s.value} type="button" role="radio" aria-checked={status === s.value}
                  className={status === s.value ? `badge ${s.badge}` : styles.chip} onClick={() => { setStatus(s.value); setSaved(false); }}>
                  {s.label}
                </button>
              ))}
            </div>
            <label>
              <span className="label">Notes (only the team sees these)</span>
              <textarea className="input" rows={5} maxLength={NOTES_MAX} value={notes}
                onChange={(e) => { setNotes(e.target.value); setSaved(false); }} />
              <span className={styles.counter}>{notes.length}/{NOTES_MAX}</span>
            </label>
            {update.error && <p className="error-box">{update.error.message}</p>}
            {saved && <p className="muted" role="status">Saved.</p>}
            <button type="submit" className="btn btn-primary" disabled={update.isPending}>
              {update.isPending ? "Saving..." : "Save"}
            </button>
          </form>

          <button type="button" className="btn" onClick={() => setConfirmDelete(true)}><Trash2 size={16} /> Delete application</button>
        </div>
      </aside>

      <ConfirmDialog open={confirmDelete} title="Delete this application?"
        message={`${app.name}'s application for ${app.roleTitle} will be removed for good.`} confirmLabel="Delete" danger
        busy={del.isPending} onCancel={() => setConfirmDelete(false)}
        onConfirm={() => del.mutate(app.id, { onSuccess: () => { setConfirmDelete(false); onClose(); }, onSettled: () => setConfirmDelete(false) })} />
    </div>
  );
}
