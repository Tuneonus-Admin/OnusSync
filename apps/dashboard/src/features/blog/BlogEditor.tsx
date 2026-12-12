"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, Pencil, Save, Send } from "lucide-react";
import { ApiError } from "@/lib/api";
import {
  WEBSITE_URL, previewMarkdown, siteUpdateText, usePost, useSavePost,
  type Post, type PostForm, type PostStatus,
} from "@/lib/blog";
import styles from "./blog.module.css";

const EMPTY: PostForm = {
  title: "", slug: "", excerpt: "", contentMd: "", coverImageUrl: "", coverImageAlt: "",
  category: "", authorName: "TuneOnus", status: "draft",
};

const toForm = (p: Post): PostForm => ({
  title: p.title, slug: p.slug, excerpt: p.excerpt, contentMd: p.contentMd, coverImageUrl: p.coverImageUrl ?? "",
  coverImageAlt: p.coverImageAlt ?? "", category: p.category ?? "", authorName: p.authorName, status: p.status,
});

const slugify = (s: string) =>
  s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120);

export default function BlogEditor({ id }: { id: number | null }) {
  const router = useRouter();
  const { data: post, isLoading, error } = usePost(id);
  const save = useSavePost(id);
  const [form, setForm] = useState<PostForm>(EMPTY);
  const [slugTouched, setSlugTouched] = useState(false);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [loadedId, setLoadedId] = useState<number | null>(null);

  // Fill the form once when the post arrives.
  if (post && loadedId !== post.id) {
    setLoadedId(post.id);
    setForm(toForm(post));
    setSlugTouched(true);
  }

  const preview = useQuery({
    queryKey: ["blog-preview", form.contentMd],
    queryFn: () => previewMarkdown(form.contentMd),
    enabled: tab === "preview",
    staleTime: Infinity,
  });

  const set = <K extends keyof PostForm>(key: K, value: PostForm[K]) => {
    setForm((f) => ({ ...f, [key]: value, ...(key === "title" && !slugTouched ? { slug: slugify(String(value)) } : {}) }));
    setFields((x) => ({ ...x, [key]: "" }));
  };

  function submit(status: PostStatus) {
    setNotice("");
    save.mutate({ ...form, status }, {
      onSuccess: (r) => {
        setFields({});
        setNotice(siteUpdateText[r.siteUpdate]);
        setForm(toForm(r.data));
        if (!id) router.replace(`/blog/${r.data.id}`);
      },
      onError: (e) => {
        setNotice(e.message);
        if (e instanceof ApiError && e.fields) setFields(e.fields);
      },
    });
  }

  if (id && isLoading) return <div className={styles.state}><div className="spinner" role="status" aria-label="Loading" /></div>;
  if (id && error) return <p className="error-box">{error.message}</p>;

  const published = post?.status === "published";
  const err = (k: string) => fields[k] ? <span className={styles.fieldError}>{fields[k]}</span> : null;

  return (
    <form className={styles.editor} onSubmit={(e) => { e.preventDefault(); submit(form.status); }}>
      <div className={styles.editorTop}>
        <Link href="/blog" className="btn"><ArrowLeft size={18} /> All posts</Link>
        <span className={`badge ${published ? "badge-3" : "badge-2"}`}>{published ? "Published" : "Draft"}</span>
        <div className={styles.actions}>
          {published && (
            <a href={`${WEBSITE_URL}/blog/${post?.slug}`} target="_blank" rel="noopener noreferrer" className="btn">
              <Eye size={18} /> View on site
            </a>
          )}
          {published ? (
            <>
              <button type="button" className="btn" disabled={save.isPending} onClick={() => submit("draft")}>Unpublish</button>
              <button type="button" className="btn btn-primary" disabled={save.isPending} onClick={() => submit("published")}>
                <Save size={18} /> Update post
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn" disabled={save.isPending} onClick={() => submit("draft")}>
                <Save size={18} /> Save draft
              </button>
              <button type="button" className="btn btn-primary" disabled={save.isPending} onClick={() => submit("published")}>
                <Send size={18} /> Publish
              </button>
            </>
          )}
        </div>
      </div>

      {notice && <p className={styles.notice} role="status">{notice}</p>}

      <div className={styles.editorGrid}>
        <section className={`card ${styles.main}`}>
          <label className={styles.field}>
            <span className="label">Title</span>
            <input className="input" value={form.title} onChange={(e) => set("title", e.target.value)} maxLength={200} required />
            {err("title")}
          </label>

          <div className={styles.field}>
            <div className={styles.tabs} role="tablist" aria-label="Content">
              <button type="button" role="tab" aria-selected={tab === "write"} className={tab === "write" ? styles.chipOn : styles.chip}
                onClick={() => setTab("write")}><Pencil size={14} /> Write</button>
              <button type="button" role="tab" aria-selected={tab === "preview"} className={tab === "preview" ? styles.chipOn : styles.chip}
                onClick={() => setTab("preview")}><Eye size={14} /> Preview</button>
            </div>
            {tab === "write" ? (
              <>
                <textarea className={`input ${styles.content}`} value={form.contentMd} aria-label="Content (Markdown)"
                  onChange={(e) => set("contentMd", e.target.value)} required
                  placeholder={"## A heading\n\nA paragraph with **bold**, *italic* and a [link](https://example.com).\n\n- List item\n\n![Image alt](https://...)"} />
                <span className="muted">
                  Markdown: ## heading, **bold**, *italic*, [text](url), ![alt](image-url), - list, 1. list, &gt; quote, ``` code ```.
                </span>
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
            {err("contentMd")}
          </div>
        </section>

        <aside className={`card ${styles.side}`}>
          <label className={styles.field}>
            <span className="label">URL slug</span>
            <input className="input" value={form.slug} maxLength={120}
              onChange={(e) => { setSlugTouched(true); set("slug", e.target.value.toLowerCase()); }} />
            <span className="muted">/blog/{form.slug || "..."}{published ? " · changing this breaks old links" : ""}</span>
            {err("slug")}
          </label>
          <label className={styles.field}>
            <span className="label">Summary (search and cards)</span>
            <textarea className="input" rows={4} value={form.excerpt} maxLength={300} onChange={(e) => set("excerpt", e.target.value)} />
            <span className="muted">{form.excerpt.length}/300 · left empty, the start of the post is used.</span>
            {err("excerpt")}
          </label>
          <label className={styles.field}>
            <span className="label">Category</span>
            <input className="input" value={form.category} maxLength={60} onChange={(e) => set("category", e.target.value)} />
            {err("category")}
          </label>
          <label className={styles.field}>
            <span className="label">Author</span>
            <input className="input" value={form.authorName} maxLength={100} onChange={(e) => set("authorName", e.target.value)} />
          </label>
          <label className={styles.field}>
            <span className="label">Cover image URL (https)</span>
            <input className="input" type="url" value={form.coverImageUrl} maxLength={1000} placeholder="https://..."
              onChange={(e) => set("coverImageUrl", e.target.value)} />
            {err("coverImageUrl")}
          </label>
          {form.coverImageUrl.startsWith("https://") && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={form.coverImageUrl} alt="" className={styles.coverPreview} />
          )}
          <label className={styles.field}>
            <span className="label">Cover image alt text</span>
            <input className="input" value={form.coverImageAlt} maxLength={200} onChange={(e) => set("coverImageAlt", e.target.value)} />
          </label>
        </aside>
      </div>
    </form>
  );
}
