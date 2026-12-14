"use client";

import { useState } from "react";
import Link from "next/link";
import { Download, Pencil, Plus, Search, Trash2 } from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";
import StatStrip from "@/components/StatStrip";
import {
  INVOICE_STATUSES, downloadInvoicePdf, formatDay, money, useDeleteInvoice, useInvoiceStats, useInvoices, useSetInvoiceStatus,
  type Invoice,
} from "@/lib/invoices";
import styles from "@/features/blog/blog.module.css";

export default function InvoicesPage() {
  const [filters, setFilters] = useState({ page: 1, status: "", search: "" });
  const [toDelete, setToDelete] = useState<Invoice | null>(null);
  const [notice, setNotice] = useState("");
  const { data, isLoading, error, refetch } = useInvoices(filters);
  const { data: stats } = useInvoiceStats();
  const setStatus = useSetInvoiceStatus();
  const del = useDeleteInvoice();
  const rows = data?.data ?? [];
  const p = data?.pagination;

  const pdf = (inv: Invoice) => downloadInvoicePdf(inv).catch((e: Error) => setNotice(e.message));

  return (
    <>
      {stats && (
        <StatStrip label="Invoice summary" items={[
          { label: "Invoices", value: stats.count },
          { label: "Draft", value: stats.byStatus.draft },
          { label: "Sent (unpaid)", value: stats.byStatus.sent },
          { label: "Paid", value: stats.byStatus.paid },
          ...stats.byCurrency.flatMap((c) => [
            { label: `Billed ${c.currency}`, value: money(Number(c.total), c.currency as Invoice["currency"]) },
            { label: `Received ${c.currency}`, value: money(Number(c.paid), c.currency as Invoice["currency"]) },
          ]),
        ]} />
      )}
      <section className={`card ${styles.toolbar}`}>
        <div className={styles.search}>
          <Search size={18} aria-hidden />
          <input className="input" type="search" placeholder="Search number, client or email" aria-label="Search invoices"
            value={filters.search} onChange={(e) => setFilters((f) => ({ ...f, page: 1, search: e.target.value }))} />
        </div>
        <div className={styles.chips} role="group" aria-label="Status">
          {[{ value: "", label: "All" }, ...INVOICE_STATUSES].map((f) => (
            <button key={f.value} type="button" aria-pressed={filters.status === f.value}
              className={filters.status === f.value ? styles.chipOn : styles.chip}
              onClick={() => setFilters((x) => ({ ...x, page: 1, status: f.value }))}>
              {f.label}
            </button>
          ))}
        </div>
        <div className={styles.actions}>
          <Link href="/invoices/new" className="btn btn-primary"><Plus size={18} /> New invoice</Link>
        </div>
      </section>

      {notice && <p className={styles.notice} role="status">{notice}</p>}

      <section className={`card ${styles.tableCard}`}>
        {isLoading ? (
          <div className={styles.state}><div className="spinner" role="status" aria-label="Loading" /></div>
        ) : error ? (
          <div className={styles.state}>
            <p className="error-box">{error.message}</p>
            <button type="button" className="btn" onClick={() => refetch()}>Try again</button>
          </div>
        ) : !rows.length ? (
          <div className={styles.state}>
            <p className="muted">{filters.status || filters.search ? "No invoices match these filters." : "No invoices yet."}</p>
            <Link href="/invoices/new" className="btn btn-primary"><Plus size={18} /> Create the first invoice</Link>
          </div>
        ) : (
          <div className={styles.scroll}>
            <table className={styles.table}>
              <thead>
                <tr><th>Invoice</th><th>Client</th><th>Date</th><th>Due</th><th>Total</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr>
              </thead>
              <tbody>
                {rows.map((inv) => {
                  return (
                    <tr key={inv.id}>
                      <td className={styles.nowrap}><Link href={`/invoices/${inv.id}`} className={styles.titleLink}>{inv.number}</Link></td>
                      <td>{inv.clientName}<span className={styles.sub}>{inv.clientBusiness ?? inv.clientEmail ?? ""}</span></td>
                      <td className={styles.nowrap}>{formatDay(inv.issueDate)}</td>
                      <td className={styles.nowrap}>{formatDay(inv.dueDate)}</td>
                      <td className={styles.nowrap}>{money(inv.total, inv.currency)}</td>
                      <td>
                        <select className="input" aria-label={`Status of ${inv.number}`} value={inv.status} disabled={setStatus.isPending}
                          onChange={(e) => setStatus.mutate({ id: inv.id, status: e.target.value as Invoice["status"] }, {
                            onError: (er) => setNotice(er.message),
                          })}>
                          {INVOICE_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                        </select>
                      </td>
                      <td>
                        <div className={styles.rowActions}>
                          <Link href={`/invoices/${inv.id}`} className="btn btn-icon" aria-label={`Edit ${inv.number}`} title="Edit"><Pencil size={16} /></Link>
                          <button type="button" className="btn btn-icon" onClick={() => pdf(inv)} aria-label={`Download ${inv.number}`} title="Download PDF">
                            <Download size={16} />
                          </button>
                          {inv.status === "draft" && (
                            <button type="button" className="btn btn-icon" onClick={() => setToDelete(inv)} aria-label={`Delete ${inv.number}`} title="Delete">
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {p && p.pages > 1 && (
        <div className={styles.toolbar} style={{ marginTop: "var(--spacing-sm)" }}>
          <span className="muted">Page {p.page} of {p.pages} · {p.total} invoices</span>
          <div className={styles.actions}>
            <button type="button" className="btn" disabled={!p.hasPrev} onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}>Previous</button>
            <button type="button" className="btn" disabled={!p.hasNext} onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}>Next</button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="Delete this draft?"
        message={`Draft ${toDelete?.number ?? ""} for ${toDelete?.clientName ?? ""} will be removed. Its number is not reused.`}
        confirmLabel="Delete"
        danger
        busy={del.isPending}
        onConfirm={() => toDelete && del.mutate(toDelete.id, {
          onSettled: () => setToDelete(null),
          onError: (e) => setNotice(e.message),
        })}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
