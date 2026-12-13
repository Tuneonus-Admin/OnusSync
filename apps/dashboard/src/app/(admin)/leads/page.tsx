"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Download, RefreshCw, Search } from "lucide-react";
import { STATUSES, formatDateTime, statusLabel, useLeads, type Lead, type LeadFilters } from "@/lib/leads";
import LeadDrawer from "@/features/leads/LeadDrawer";
import styles from "./leads.module.css";

const EMPTY: LeadFilters = { page: 1, limit: 15, status: "", source: "", pagePath: "", searchTerm: "", sortBy: "newest" };

function toCsv(leads: Lead[]): string {
  const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const head = ["Name", "Email", "Mobile", "Message", "Service", "Found us via", "Source", "Page", "Status", "Assigned to", "Date"];
  const rows = leads.map((l) => [l.name, l.email, l.mobile, l.message, l.service, l.foundUs, l.source, l.pagePath, statusLabel(l.status),
    l.assignedTo, new Date(l.createdAt).toISOString()]);
  return [head, ...rows].map((r) => r.map(cell).join(",")).join("\n");
}

export default function LeadsPage() {
  const [filters, setFilters] = useState<LeadFilters>(EMPTY);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const { data, isLoading, isFetching, error, refetch } = useLeads(filters);
  const leads = data?.data ?? [];
  const p = data?.pagination;
  const selected = leads.find((l) => l.id === selectedId) ?? null;

  const set = <K extends keyof LeadFilters>(key: K, value: LeadFilters[K]) =>
    setFilters((f) => ({ ...f, [key]: value, page: key === "page" ? (value as number) : 1 }));

  function exportCsv() {
    const url = URL.createObjectURL(new Blob([toCsv(leads)], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `tuneonus-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <section className={`card ${styles.toolbar}`}>
        <div className={styles.search}>
          <Search size={18} aria-hidden />
          <input className="input" type="search" placeholder="Search name, email, phone or message"
            aria-label="Search leads" value={filters.searchTerm} onChange={(e) => set("searchTerm", e.target.value)} />
        </div>

        <div className={styles.chips} role="group" aria-label="Status">
          {[{ value: "", label: "All" }, ...STATUSES.map((s) => ({ value: String(s.value), label: s.label }))].map((s) => (
            <button key={s.value} type="button" aria-pressed={filters.status === s.value}
              className={filters.status === s.value ? styles.chipOn : styles.chip} onClick={() => set("status", s.value)}>
              {s.label}
            </button>
          ))}
        </div>

        <div className={styles.row}>
          <input className="input" placeholder="Source (e.g. website)" aria-label="Source"
            value={filters.source} onChange={(e) => set("source", e.target.value)} />
          <input className="input" placeholder="Page (e.g. /contact)" aria-label="Page"
            value={filters.pagePath} onChange={(e) => set("pagePath", e.target.value)} />
          <select className="input" aria-label="Sort" value={filters.sortBy}
            onChange={(e) => set("sortBy", e.target.value as LeadFilters["sortBy"])}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
          <button type="button" className="btn" onClick={() => setFilters(EMPTY)}>Clear</button>
          <button type="button" className="btn btn-icon" aria-label="Refresh" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw size={18} className={isFetching ? styles.spin : ""} />
          </button>
          <button type="button" className="btn btn-primary" onClick={exportCsv} disabled={!leads.length}>
            <Download size={18} /> Export CSV
          </button>
        </div>
      </section>

      <section className={`card ${styles.tableCard}`}>
        {isLoading ? (
          <div className={styles.state}><div className="spinner" role="status" aria-label="Loading" /></div>
        ) : error ? (
          <div className={styles.state}>
            <p className="error-box">{error.message}</p>
            <button type="button" className="btn" onClick={() => refetch()}>Try again</button>
          </div>
        ) : !leads.length ? (
          <div className={styles.state}><p className="muted">No leads match these filters.</p></div>
        ) : (
          <div className={styles.scroll}>
            <table className={styles.table}>
              <thead>
                <tr><th>Lead</th><th>Contact</th><th>Source</th><th>Received</th><th>Status</th></tr>
              </thead>
              <tbody>
                {leads.map((l) => (
                  <tr key={l.id} tabIndex={0} onClick={() => setSelectedId(l.id)}
                    onKeyDown={(e) => { if (e.key === "Enter") setSelectedId(l.id); }}>
                    <td>
                      <strong>{l.name}</strong>
                      <span className={styles.sub}>{l.assignedTo ? `Assigned: ${l.assignedTo}` : l.message.slice(0, 60)}</span>
                    </td>
                    <td>{l.email}<span className={styles.sub}>{l.mobile}</span></td>
                    <td>{l.source || "-"}<span className={styles.sub}>{l.pagePath || "/"}</span></td>
                    <td className={styles.nowrap}>{formatDateTime(l.createdAt)}</td>
                    <td><span className={`badge badge-${l.status}`}>{statusLabel(l.status)}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {p && p.total > 0 && (
          <footer className={styles.pager}>
            <span className="muted">{p.total} leads · page {p.page} of {p.pages}</span>
            <div className={styles.pagerBtns}>
              <select className="input" aria-label="Rows per page" value={filters.limit}
                onChange={(e) => set("limit", Number(e.target.value))}>
                {[15, 25, 50].map((n) => <option key={n} value={n}>{n} / page</option>)}
              </select>
              <button type="button" className="btn btn-icon" aria-label="Previous page" disabled={!p.hasPrev}
                onClick={() => set("page", p.page - 1)}><ChevronLeft size={18} /></button>
              <button type="button" className="btn btn-icon" aria-label="Next page" disabled={!p.hasNext}
                onClick={() => set("page", p.page + 1)}><ChevronRight size={18} /></button>
            </div>
          </footer>
        )}
      </section>

      {selected && <LeadDrawer lead={selected} onClose={() => setSelectedId(null)} />}
    </>
  );
}
