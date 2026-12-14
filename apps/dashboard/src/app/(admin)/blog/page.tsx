"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Eye, EyeOff, Pencil, Plus, RefreshCw, Search, Trash2 } from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";
import {
  WEBSITE_URL, formatDate, siteUpdateText, useDeletePost, usePosts, useRebuildSite, useSetStatus,
  type PostSummary,
} from "@/lib/blog";
import styles from "@/features/blog/blog.module.css";

const FILTERS = [
  { value: "", label: "All" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Drafts" },
];

export default function BlogListPage() {
  const [filters, setFilters] = useState({ status: "", search: "" });
  const [toDelete, setToDelete] = useState<PostSummary | null>(null);
  const [notice, setNotice] = useState("");
  const { data: posts = [], isLoading, error, refetch } = usePosts(filters);
  const setStatus = useSetStatus();
  const del = useDeletePost();
  const rebuild = useRebuildSite();

  const toggle = (p: PostSummary) =>
    setStatus.mutate(
      { id: p.id, status: p.status === "published" ? "draft" : "published" },
      { onSuccess: (r) => setNotice(siteUpdateText[r.siteUpdate]), onError: (e) => setNotice(e.message) },
    );

  return (
    <>
      <section className={`card ${styles.toolbar}`}>
        <div className={styles.search}>
          <Search size={18} aria-hidden />
          <input className="input" type="search" placeholder="Search title or slug" aria-label="Search posts"
            value={filters.search} onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))} />
        </div>
        <div className={styles.chips} role="group" aria-label="Status">
          {FILTERS.map((f) => (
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
          <Link href="/blog/new" className="btn btn-primary"><Plus size={18} /> New post</Link>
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
        ) : !posts.length ? (
          <div className={styles.state}>
            <p className="muted">{filters.status || filters.search ? "No posts match these filters." : "No blog posts yet."}</p>
            <Link href="/blog/new" className="btn btn-primary"><Plus size={18} /> Write the first post</Link>
          </div>
        ) : (
          <div className={styles.scroll}>
            <table className={styles.table}>
              <thead>
                <tr><th>Post</th><th>Category</th><th>Status</th><th>Published</th><th>Views</th><th>Updated</th><th><span className="sr-only">Actions</span></th></tr>
              </thead>
              <tbody>
                {posts.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <Link href={`/blog/${p.id}`} className={styles.titleLink}>{p.title}</Link>
                      <span className={styles.sub}>/blog/{p.slug} · {p.readingMinutes} min read</span>
                    </td>
                    <td>{p.category || "-"}</td>
                    <td>
                      <span className={`badge ${p.status === "published" ? "badge-3" : "badge-2"}`}>
                        {p.status === "published" ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td className={styles.nowrap}>{formatDate(p.publishedAt)}</td>
                    <td>{p.viewCount ?? 0}</td>
                    <td className={styles.nowrap}>{formatDate(p.updatedAt)}</td>
                    <td>
                      <div className={styles.rowActions}>
                        <Link href={`/blog/${p.id}`} className="btn btn-icon" aria-label={`Edit ${p.title}`} title="Edit">
                          <Pencil size={16} />
                        </Link>
                        <button type="button" className="btn btn-icon" disabled={setStatus.isPending} onClick={() => toggle(p)}
                          aria-label={p.status === "published" ? "Unpublish" : "Publish"}
                          title={p.status === "published" ? "Unpublish" : "Publish"}>
                          {p.status === "published" ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                        {p.status === "published" && (
                          <a href={`${WEBSITE_URL}/blog/${p.slug}`} target="_blank" rel="noopener noreferrer"
                            className="btn btn-icon" aria-label="Open on website" title="Open on website">
                            <ExternalLink size={16} />
                          </a>
                        )}
                        <button type="button" className="btn btn-icon" onClick={() => setToDelete(p)}
                          aria-label={`Delete ${p.title}`} title="Delete">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={!!toDelete}
        title="Delete this post?"
        message={`"${toDelete?.title ?? ""}" will be removed for good${toDelete?.status === "published" ? " and taken off the website" : ""}.`}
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
