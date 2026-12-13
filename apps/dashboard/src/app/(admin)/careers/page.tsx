"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Inbox, Pencil, Plus, RefreshCw, Search, Trash2 } from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";
import CareersTabs from "@/features/careers/CareersTabs";
import { WEBSITE_URL, formatDate, siteUpdateText, useRebuildSite } from "@/lib/blog";
import { ROLE_STATUSES, roleStatus, useDeleteRole, useRoles, useSetRoleStatus, type RoleStatus, type RoleSummary } from "@/lib/careers";
import styles from "@/features/blog/blog.module.css";

export default function RolesPage() {
  const [filters, setFilters] = useState({ status: "", search: "" });
  const [toDelete, setToDelete] = useState<RoleSummary | null>(null);
  const [notice, setNotice] = useState("");
  const { data: roles = [], isLoading, error, refetch } = useRoles(filters);
  const setStatus = useSetRoleStatus();
  const del = useDeleteRole();
  const rebuild = useRebuildSite();

  const change = (r: RoleSummary, status: RoleStatus) =>
    setStatus.mutate({ id: r.id, status }, {
      onSuccess: (res) => setNotice(siteUpdateText[res.siteUpdate]),
      onError: (e) => setNotice(e.message),
    });

  return (
    <>
      <CareersTabs />
      <section className={`card ${styles.toolbar}`}>
        <div className={styles.search}>
          <Search size={18} aria-hidden />
          <input className="input" type="search" placeholder="Search title or slug" aria-label="Search roles"
            value={filters.search} onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))} />
        </div>
        <div className={styles.chips} role="group" aria-label="Status">
          {[{ value: "", label: "All" }, ...ROLE_STATUSES].map((f) => (
            <button key={f.value} type="button" aria-pressed={filters.status === f.value}
              className={filters.status === f.value ? styles.chipOn : styles.chip}
              onClick={() => setFilters((x) => ({ ...x, status: f.value }))}>
              {f.label}
            </button>
          ))}
        </div>
        <div className={styles.actions}>
          <button type="button" className="btn" disabled={rebuild.isPending}
            onClick={() => rebuild.mutate(undefined, {
              onSuccess: (r) => setNotice(siteUpdateText[r.siteUpdate]),
              onError: (e) => setNotice(e.message),
            })}>
            <RefreshCw size={18} /> Update website
          </button>
          <Link href="/careers/new" className="btn btn-primary"><Plus size={18} /> New role</Link>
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
        ) : !roles.length ? (
          <div className={styles.state}>
            <p className="muted">{filters.status || filters.search ? "No roles match these filters." : "No roles yet. The careers page shows an empty state."}</p>
            <Link href="/careers/new" className="btn btn-primary"><Plus size={18} /> Add the first role</Link>
          </div>
        ) : (
          <div className={styles.scroll}>
            <table className={styles.table}>
              <thead>
                <tr><th>Role</th><th>Details</th><th>Status</th><th>Applications</th><th>Updated</th><th><span className="sr-only">Actions</span></th></tr>
              </thead>
              <tbody>
                {roles.map((r) => {
                  const st = roleStatus(r.status);
                  return (
                    <tr key={r.id}>
                      <td>
                        <Link href={`/careers/${r.id}`} className={styles.titleLink}>{r.title}</Link>
                        <span className={styles.sub}>/careers/{r.slug}</span>
                      </td>
                      <td>{[r.department, r.location, r.employmentType, r.workMode].filter(Boolean).join(" · ") || "-"}</td>
                      <td><span className={`badge ${st.badge}`}>{st.label}</span></td>
                      <td>
                        <Link href={`/careers/applications?roleId=${r.id}`} className={styles.titleLink}>{r.applicationCount ?? 0}</Link>
                      </td>
                      <td className={styles.nowrap}>{formatDate(r.updatedAt)}</td>
                      <td>
                        <div className={styles.rowActions}>
                          <Link href={`/careers/${r.id}`} className="btn btn-icon" aria-label={`Edit ${r.title}`} title="Edit">
                            <Pencil size={16} />
                          </Link>
                          {r.status === "open" ? (
                            <button type="button" className="btn" disabled={setStatus.isPending} onClick={() => change(r, "closed")}>Close</button>
                          ) : (
                            <button type="button" className="btn" disabled={setStatus.isPending} onClick={() => change(r, "open")}>
                              {r.status === "closed" ? "Reopen" : "Open"}
                            </button>
                          )}
                          <Link href={`/careers/applications?roleId=${r.id}`} className="btn btn-icon" aria-label="Applications" title="Applications">
                            <Inbox size={16} />
                          </Link>
                          {r.status === "open" && (
                            <a href={`${WEBSITE_URL}/careers/${r.slug}`} target="_blank" rel="noopener noreferrer"
                              className="btn btn-icon" aria-label="Open on website" title="Open on website">
                              <ExternalLink size={16} />
                            </a>
                          )}
                          <button type="button" className="btn btn-icon" onClick={() => setToDelete(r)}
                            aria-label={`Delete ${r.title}`} title="Delete">
                            <Trash2 size={16} />
                          </button>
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

      <ConfirmDialog
        open={!!toDelete}
        title="Delete this role?"
        message={`"${toDelete?.title ?? ""}" will be removed${toDelete?.status === "open" ? " and taken off the website" : ""}. Its applications are kept. To stop new applications but keep the role, use Close instead.`}
        confirmLabel="Delete"
        danger
        busy={del.isPending}
        onConfirm={() => toDelete && del.mutate(toDelete.id, {
          onSuccess: (r) => { setNotice(siteUpdateText[r.siteUpdate]); setToDelete(null); },
          onError: (e) => { setNotice(e.message); setToDelete(null); },
        })}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
