"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Download, RefreshCw, Search } from "lucide-react";
import CareersTabs from "@/features/careers/CareersTabs";
import StatStrip from "@/components/StatStrip";
import ApplicationDrawer from "@/features/careers/ApplicationDrawer";
import { formatDateTime } from "@/lib/leads";
import {
  APPLICATION_STATUSES, appStatus, fetchApplications, useApplicationStats, useApplications, useRoles,
  type Application, type ApplicationFilters,
} from "@/lib/careers";
import styles from "../../leads/leads.module.css";

const EMPTY: ApplicationFilters = { page: 1, limit: 20, status: "", roleId: "", search: "" };

function toCsv(apps: Application[]): string {
  const cell = (v: unknown) => {
    const s = String(v ?? "");
    // Stop spreadsheet apps from running a cell as a formula.
    return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
  };
  const head = ["Name", "Email", "Phone", "Role", "Location", "Experience", "Resume", "LinkedIn", "Portfolio", "Message",
    "Status", "Notes", "Received"];
  const rows = apps.map((a) => [a.name, a.email, a.phone, a.roleTitle, a.location, a.experience, a.resumeUrl, a.linkedinUrl,
    a.portfolioUrl, a.message, appStatus(a.status).label, a.notes, new Date(a.createdAt).toISOString()]);
  return [head, ...rows].map((r) => r.map(cell).join(",")).join("\n");
}

function ApplicationsInner() {
  const params = useSearchParams();
  const [filters, setFilters] = useState<ApplicationFilters>({ ...EMPTY, roleId: params.get("roleId") ?? "" });
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");
  const { data, isLoading, isFetching, error, refetch } = useApplications(filters);
  const { data: stats } = useApplicationStats();
  const { data: roles = [] } = useRoles();
  const apps = data?.data ?? [];
  const p = data?.pagination;
  const selected = apps.find((a) => a.id === selectedId) ?? null;

  const set = <K extends keyof ApplicationFilters>(key: K, value: ApplicationFilters[K]) =>
    setFilters((f) => ({ ...f, [key]: value, page: key === "page" ? (value as number) : 1 }));

  // Exports every application that matches the filters, not just this page.
  async function exportCsv() {
    setExporting(true);
    setExportError("");
    try {
      const all = await fetchApplications({ ...filters, page: 1, limit: 500 });
      const url = URL.createObjectURL(new Blob([toCsv(all.data)], { type: "text/csv" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `tuneonus-applications-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setExportError(e instanceof Error ? e.message : "Export failed");
    } finally {
      setExporting(false);
    }
  }

  return (
    <>
      <CareersTabs />
      {stats && (
        <StatStrip label="Application summary" items={[
          { label: "Applications", value: stats.total },
          ...APPLICATION_STATUSES.filter((s) => stats.byStatus[s.value]).map((s) => ({ label: s.label, value: stats.byStatus[s.value] ?? 0 })),
          ...stats.byRole.slice(0, 4).map((r) => ({ label: r.roleTitle, value: r.count })),
        ]} />
      )}
      <section className={`card ${styles.toolbar}`}>
        <div className={styles.search}>
          <Search size={18} aria-hidden />
          <input className="input" type="search" placeholder="Search name, email, phone or role"
            aria-label="Search applications" value={filters.search} onChange={(e) => set("search", e.target.value)} />
        </div>

        <div className={styles.chips} role="group" aria-label="Status">
          {[{ value: "", label: "All" }, ...APPLICATION_STATUSES].map((s) => (
            <button key={s.value} type="button" aria-pressed={filters.status === s.value}
              className={filters.status === s.value ? styles.chipOn : styles.chip} onClick={() => set("status", s.value)}>
              {s.label}
            </button>
          ))}
        </div>

        <div className={styles.row}>
          <select className="input" aria-label="Role" value={filters.roleId} onChange={(e) => set("roleId", e.target.value)}>
            <option value="">All roles</option>
            {roles.map((r) => <option key={r.id} value={String(r.id)}>{r.title}</option>)}
          </select>
          <button type="button" className="btn" onClick={() => setFilters(EMPTY)}>Clear</button>
          <button type="button" className="btn btn-icon" aria-label="Refresh" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw size={18} className={isFetching ? styles.spin : ""} />
          </button>
          <button type="button" className="btn btn-primary" onClick={exportCsv} disabled={!apps.length || exporting}>
            <Download size={18} /> {exporting ? "Exporting..." : "Export CSV"}
          </button>
        </div>
        {exportError && <p className="error-box">{exportError}</p>}
      </section>

      <section className={`card ${styles.tableCard}`}>
        {isLoading ? (
          <div className={styles.state}><div className="spinner" role="status" aria-label="Loading" /></div>
        ) : error ? (
          <div className={styles.state}>
            <p className="error-box">{error.message}</p>
            <button type="button" className="btn" onClick={() => refetch()}>Try again</button>
          </div>
        ) : !apps.length ? (
          <div className={styles.state}><p className="muted">No applications match these filters.</p></div>
        ) : (
          <div className={styles.scroll}>
            <table className={styles.table}>
              <thead>
                <tr><th>Applicant</th><th>Role</th><th>Contact</th><th>Received</th><th>Status</th></tr>
              </thead>
              <tbody>
                {apps.map((a) => {
                  const st = appStatus(a.status);
                  return (
                    <tr key={a.id} tabIndex={0} onClick={() => setSelectedId(a.id)}
                      onKeyDown={(e) => { if (e.key === "Enter") setSelectedId(a.id); }}>
                      <td>
                        <strong>{a.name}</strong>
                        <span className={styles.sub}>{[a.location, a.experience].filter(Boolean).join(" · ") || "-"}</span>
                      </td>
                      <td>{a.roleTitle}{a.notes && <span className={styles.sub}>Has notes</span>}</td>
                      <td>{a.email}<span className={styles.sub}>{a.phone}</span></td>
                      <td className={styles.nowrap}>{formatDateTime(a.createdAt)}</td>
                      <td><span className={`badge ${st.badge}`}>{st.label}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {p && p.total > 0 && (
          <footer className={styles.pager}>
            <span className="muted">{p.total} applications · page {p.page} of {p.pages}</span>
            <div className={styles.pagerBtns}>
              <button type="button" className="btn btn-icon" aria-label="Previous page" disabled={!p.hasPrev}
                onClick={() => set("page", p.page - 1)}><ChevronLeft size={18} /></button>
              <button type="button" className="btn btn-icon" aria-label="Next page" disabled={!p.hasNext}
                onClick={() => set("page", p.page + 1)}><ChevronRight size={18} /></button>
            </div>
          </footer>
        )}
      </section>

      {selected && <ApplicationDrawer key={selected.id} app={selected} onClose={() => setSelectedId(null)} />}
    </>
  );
}

export default function ApplicationsPage() {
  return (
    <Suspense fallback={<div className="spinner" role="status" aria-label="Loading" />}>
      <ApplicationsInner />
    </Suspense>
  );
}
