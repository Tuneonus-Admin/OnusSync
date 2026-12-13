"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, Pencil, Save, Send, XCircle } from "lucide-react";
import { ApiError } from "@/lib/api";
import { WEBSITE_URL, siteUpdateText } from "@/lib/blog";
import { previewRole, roleStatus, useRole, useSaveRole, type Role, type RoleForm, type RoleStatus } from "@/lib/careers";
import styles from "@/features/blog/blog.module.css";

const EMPTY: RoleForm = {
  title: "", slug: "", department: "", location: "", employmentType: "", workMode: "", summary: "", descriptionMd: "", status: "draft",
};

const toForm = (r: Role): RoleForm => ({
  title: r.title, slug: r.slug, department: r.department ?? "", location: r.location ?? "",
  employmentType: r.employmentType ?? "", workMode: r.workMode ?? "", summary: r.summary, descriptionMd: r.descriptionMd, status: r.status,
});

const slugify = (s: string) =>
  s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120);

const TEMPLATE = "## About the role\n\n\n## What you will do\n\n- \n\n## What we look for\n\n- \n\n## Good to have\n\n- ";

export default function RoleEditor({ id }: { id: number | null }) {
  const router = useRouter();
  const { data: role, isLoading, error } = useRole(id);
  const save = useSaveRole(id);
  const [form, setForm] = useState<RoleForm>(id ? EMPTY : { ...EMPTY, descriptionMd: TEMPLATE });
  const [slugTouched, setSlugTouched] = useState(false);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [loadedId, setLoadedId] = useState<number | null>(null);

  if (role && loadedId !== role.id) {
    setLoadedId(role.id);
    setForm(toForm(role));
    setSlugTouched(true);
  }

  const preview = useQuery({
    queryKey: ["role-preview", form.descriptionMd],
    queryFn: () => previewRole(form.descriptionMd),
    enabled: tab === "preview",
    staleTime: Infinity,
  });

  const set = <K extends keyof RoleForm>(key: K, value: RoleForm[K]) => {
    setForm((f) => ({ ...f, [key]: value, ...(key === "title" && !slugTouched ? { slug: slugify(String(value)) } : {}) }));
    setFields((x) => ({ ...x, [key]: "" }));
  };

  function submit(status: RoleStatus) {
    setNotice("");
    save.mutate({ ...form, status }, {
      onSuccess: (r) => {
        setFields({});
        setNotice(siteUpdateText[r.siteUpdate]);
        setForm(toForm(r.data));
        if (!id) router.replace(`/careers/${r.data.id}`);
      },
      onError: (e) => {
        setNotice(e.message);
        if (e instanceof ApiError && e.fields) setFields(e.fields);
      },
    });
  }

  if (id && isLoading) return <div className={styles.state}><div className="spinner" role="status" aria-label="Loading" /></div>;
  if (id && error) return <p className="error-box">{error.message}</p>;

  const current = role?.status ?? "draft";
  const st = roleStatus(current);
  const err = (k: string) => fields[k] ? <span className={styles.fieldError}>{fields[k]}</span> : null;
  const text = (key: keyof RoleForm, label: string, max: number, list?: string[]) => (
    <label className={styles.field}>
      <span className="label">{label}</span>
      <input className="input" value={form[key]} maxLength={max} list={list ? `${key}-options` : undefined}
        onChange={(e) => set(key, e.target.value as RoleForm[typeof key])} />
      {list && <datalist id={`${key}-options`}>{list.map((o) => <option key={o} value={o} />)}</datalist>}
      {err(key)}
    </label>
  );

  return (
    <form className={styles.editor} onSubmit={(e) => { e.preventDefault(); submit(current); }}>
      <div className={styles.editorTop}>
        <Link href="/careers" className="btn"><ArrowLeft size={18} /> All roles</Link>
        <span className={`badge ${st.badge}`}>{st.label}</span>
        <div className={styles.actions}>
          {current === "open" && (
            <a href={`${WEBSITE_URL}/careers/${role?.slug}`} target="_blank" rel="noopener noreferrer" className="btn">
              <Eye size={18} /> View on site
            </a>
          )}
          {current === "open" ? (
            <>
              <button type="button" className="btn" disabled={save.isPending} onClick={() => submit("closed")}>
                <XCircle size={18} /> Close role
              </button>
              <button type="button" className="btn btn-primary" disabled={save.isPending} onClick={() => submit("open")}>
                <Save size={18} /> Update role
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn" disabled={save.isPending} onClick={() => submit(current)}>
                <Save size={18} /> Save
              </button>
              <button type="button" className="btn btn-primary" disabled={save.isPending} onClick={() => submit("open")}>
                <Send size={18} /> {current === "closed" ? "Reopen role" : "Open role"}
              </button>
            </>
          )}
        </div>
      </div>

      {notice && <p className={styles.notice} role="status">{notice}</p>}

      <div className={styles.editorGrid}>
        <section className={`card ${styles.main}`}>
          <label className={styles.field}>
            <span className="label">Role title</span>
            <input className="input" value={form.title} onChange={(e) => set("title", e.target.value)} maxLength={150} required />
            {err("title")}
          </label>

          <div className={styles.field}>
            <div className={styles.tabs} role="tablist" aria-label="Description">
              <button type="button" role="tab" aria-selected={tab === "write"} className={tab === "write" ? styles.chipOn : styles.chip}
                onClick={() => setTab("write")}><Pencil size={14} /> Write</button>
              <button type="button" role="tab" aria-selected={tab === "preview"} className={tab === "preview" ? styles.chipOn : styles.chip}
                onClick={() => setTab("preview")}><Eye size={14} /> Preview</button>
            </div>
            {tab === "write" ? (
              <>
                <textarea className={`input ${styles.content}`} value={form.descriptionMd} aria-label="Description (Markdown)"
                  onChange={(e) => set("descriptionMd", e.target.value)} required />
                <span className="muted">Markdown: ## heading, **bold**, *italic*, [text](url), - list, 1. list.</span>
              </>
            ) : preview.isLoading ? (
              <div className={styles.state}><div className="spinner" role="status" aria-label="Loading" /></div>
            ) : preview.error ? (
              <p className="error-box">{preview.error.message}</p>
            ) : (
              // HTML comes from the API, which escapes everything typed in the editor.
              <div className={styles.preview}
                dangerouslySetInnerHTML={{ __html: preview.data?.html || "<p>Nothing to preview yet.</p>" }} />
            )}
            {err("descriptionMd")}
          </div>
        </section>

        <aside className={`card ${styles.side}`}>
          <label className={styles.field}>
            <span className="label">URL slug</span>
            <input className="input" value={form.slug} maxLength={120}
              onChange={(e) => { setSlugTouched(true); set("slug", e.target.value.toLowerCase()); }} />
            <span className="muted">/careers/{form.slug || "..."}{current === "open" ? " · changing this breaks old links" : ""}</span>
            {err("slug")}
          </label>
          {text("department", "Department", 80, ["Engineering", "Design", "Marketing", "Sales", "Operations"])}
          {text("location", "Location", 100)}
          {text("employmentType", "Type", 40, ["Full-time", "Part-time", "Internship", "Contract", "Freelance"])}
          {text("workMode", "Work mode", 40, ["On-site", "Hybrid", "Remote"])}
          <label className={styles.field}>
            <span className="label">Summary (list and search)</span>
            <textarea className="input" rows={4} value={form.summary} maxLength={300} onChange={(e) => set("summary", e.target.value)} />
            <span className="muted">{form.summary.length}/300 · left empty, the start of the description is used.</span>
            {err("summary")}
          </label>
        </aside>
      </div>
    </form>
  );
}
