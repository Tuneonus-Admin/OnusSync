"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";

export type PostStatus = "draft" | "published";
export type SiteUpdate = "started" | "failed" | "not-configured" | "not-needed";

export interface PostSummary {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  coverImageUrl: string | null;
  category: string | null;
  authorName: string;
  readingMinutes: number;
  status: PostStatus;
  publishedAt: string | null;
  updatedAt: string;
  viewCount?: number;
}

export interface Post extends PostSummary {
  contentMd: string;
  coverImageAlt: string | null;
}

export interface PostForm {
  title: string;
  slug: string;
  excerpt: string;
  contentMd: string;
  coverImageUrl: string;
  coverImageAlt: string;
  category: string;
  authorName: string;
  status: PostStatus;
}

type Saved = { data: Post; siteUpdate: SiteUpdate };

const keys = { all: ["blog"] as const, one: (id: number) => ["blog", id] as const };

export const WEBSITE_URL = "https://www.tuneonus.com";

export const siteUpdateText: Record<SiteUpdate, string> = {
  started: "Website is rebuilding. The change shows on the site in a few minutes.",
  failed: "Saved, but the website rebuild did not start. Use \"Update website\" to try again.",
  "not-configured": "Saved. Website rebuild is not set up yet (WEB_DEPLOY_HOOK_URL on the API).",
  "not-needed": "Saved.",
};

export function usePosts(filters: { status: string; search: string }) {
  const qs = new URLSearchParams(Object.entries(filters).filter(([, v]) => v)).toString();
  return useQuery({
    queryKey: [...keys.all, filters],
    queryFn: () => api<{ data: PostSummary[] }>(`/admin/blog?${qs}`).then((r) => r.data),
  });
}

export function usePost(id: number | null) {
  return useQuery({
    queryKey: keys.one(id ?? 0),
    queryFn: () => api<{ data: Post }>(`/admin/blog/${id}`).then((r) => r.data),
    enabled: !!id,
  });
}

export function useSavePost(id: number | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (form: PostForm) =>
      api<Saved>(id ? `/admin/blog/${id}` : "/admin/blog", {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(form),
      }),
    onSuccess: (r) => {
      qc.invalidateQueries({ queryKey: keys.all });
      qc.setQueryData(keys.one(r.data.id), r.data);
    },
  });
}

export function useSetStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: PostStatus }) =>
      api<Saved>(`/admin/blog/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }),
  });
}

export function useDeletePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api<{ siteUpdate: SiteUpdate }>(`/admin/blog/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }),
  });
}

export const useRebuildSite = () =>
  useMutation({ mutationFn: () => api<{ siteUpdate: SiteUpdate }>("/admin/blog/rebuild", { method: "POST" }) });

export const previewMarkdown = (contentMd: string) =>
  api<{ data: { html: string; readingMinutes: number } }>("/admin/blog/preview", {
    method: "POST",
    body: JSON.stringify({ contentMd }),
  }).then((r) => r.data);

export const formatDate = (d: string | null) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "-";
