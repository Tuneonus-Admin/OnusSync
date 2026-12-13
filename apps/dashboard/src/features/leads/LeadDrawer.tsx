"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Mail, Phone, Trash2, X } from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";
import {
  STATUSES, formatDateTime, statusLabel, useAddStatus, useDeleteHistory, useLeadHistory,
  type Lead, type LeadStatus,
} from "@/lib/leads";
import styles from "./LeadDrawer.module.css";

const NOTE_MAX = 1000;

export default function LeadDrawer({ lead, onClose }: { lead: Lead; onClose: () => void }) {
  const history = useLeadHistory(lead.id);
  const addStatus = useAddStatus(lead.id);
  const removeEntry = useDeleteHistory(lead.id);
  const [status, setStatus] = useState<LeadStatus>(lead.status);
  const [assignedTo, setAssignedTo] = useState(lead.assignedTo ?? "");
  const [note, setNote] = useState("");
  const [followUp, setFollowUp] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && deleteId === null) onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, deleteId]);

  function submit(e: FormEvent) {
    e.preventDefault();
    addStatus.mutate(
      {
        status,
        assignedTo: assignedTo.trim() || null,
        note: note.trim() || null,
        followUpDate: followUp ? new Date(followUp).toISOString() : null,
      },
      { onSuccess: () => { setNote(""); setFollowUp(""); } },
    );
  }

  return (
    <div className={styles.scrim} onClick={onClose}>
      <aside className={styles.drawer} role="dialog" aria-modal="true" aria-labelledby="lead-title"
        onClick={(e) => e.stopPropagation()}>
        <header className={styles.head}>
          <div>
            <h2 id="lead-title">{lead.name}</h2>
            <span className={`badge badge-${lead.status}`}>{statusLabel(lead.status)}</span>
          </div>
          <button type="button" className="btn btn-icon" aria-label="Close" onClick={onClose}><X size={18} /></button>
        </header>

        <div className={styles.body}>
          <div className={styles.quick}>
            <a className="btn" href={`mailto:${lead.email}`}><Mail size={16} /> {lead.email}</a>
            <a className="btn" href={`tel:${lead.mobile}`}><Phone size={16} /> {lead.mobile}</a>
          </div>

          <section>
            <h3 className={styles.h3}>Message</h3>
            <p className={styles.message}>{lead.message}</p>
          </section>

          <dl className={styles.meta}>
            <div><dt>Service</dt><dd>{lead.service || "-"}</dd></div>
            <div><dt>Found us via</dt><dd>{lead.foundUs || "-"}</dd></div>
            <div><dt>Source</dt><dd>{lead.source || "-"}</dd></div>
            <div><dt>Page</dt><dd>{lead.pagePath || "/"}</dd></div>
            <div><dt>Received</dt><dd>{formatDateTime(lead.createdAt)}</dd></div>
            <div><dt>Next follow-up</dt><dd>{lead.nextFollowUpAt ? formatDateTime(lead.nextFollowUpAt) : "-"}</dd></div>
            <div><dt>Alert email</dt><dd>{lead.alertStatus}</dd></div>
            <div><dt>Auto-reply</dt><dd>{lead.autoreplyStatus}</dd></div>
          </dl>

          <form className={`card ${styles.form}`} onSubmit={submit}>
            <h3 className={styles.h3}>Update status</h3>
            <div className={styles.chips} role="radiogroup" aria-label="Status">
              {STATUSES.map((s) => (
                <button key={s.value} type="button" role="radio" aria-checked={status === s.value}
                  className={status === s.value ? `badge badge-${s.value}` : styles.chip} onClick={() => setStatus(s.value)}>
                  {s.label}
                </button>
              ))}
            </div>
            <div className={styles.grid}>
              <label>
                <span className="label">Assigned to</span>
                <input className="input" maxLength={100} value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} />
              </label>
              <label>
                <span className="label">Follow-up</span>
                <input className="input" type="datetime-local" value={followUp} onChange={(e) => setFollowUp(e.target.value)} />
              </label>
            </div>
            <label>
              <span className="label">Note</span>
              <textarea className="input" rows={3} maxLength={NOTE_MAX} value={note} onChange={(e) => setNote(e.target.value)} />
              <span className={styles.counter}>{note.length}/{NOTE_MAX}</span>
            </label>
            {addStatus.error && <p className="error-box">{addStatus.error.message}</p>}
            <button type="submit" className="btn btn-primary" disabled={addStatus.isPending}>
              {addStatus.isPending ? "Saving..." : "Save update"}
            </button>
          </form>

          <section>
            <h3 className={styles.h3}>History</h3>
            {history.isLoading ? <div className="skeleton" /> : !history.data?.length ? (
              <p className="muted">No updates yet.</p>
            ) : (
              <ol className={styles.timeline}>
                {history.data.map((h) => (
                  <li key={h.id}>
                    <div className={styles.entryHead}>
                      <span className={`badge badge-${h.status}`}>{statusLabel(h.status)}</span>
                      <span className="muted">{formatDateTime(h.changedAt)} · {h.changedBy}</span>
                      <button type="button" className="btn btn-icon" aria-label="Delete entry" onClick={() => setDeleteId(h.id)}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                    {h.note && <p>{h.note}</p>}
                    {(h.assignedTo || h.followUpDate) && (
                      <p className="muted">
                        {h.assignedTo && `Assigned: ${h.assignedTo}`}
                        {h.assignedTo && h.followUpDate && " · "}
                        {h.followUpDate && `Follow-up: ${formatDateTime(h.followUpDate)}`}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </aside>

      <ConfirmDialog open={deleteId !== null} title="Delete this entry?"
        message="The lead's status goes back to the previous entry." confirmLabel="Delete" danger
        busy={removeEntry.isPending} onCancel={() => setDeleteId(null)}
        onConfirm={() => deleteId !== null && removeEntry.mutate(deleteId, { onSettled: () => setDeleteId(null) })} />
    </div>
  );
}
