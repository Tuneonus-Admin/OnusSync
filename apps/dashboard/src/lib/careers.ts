"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import type { SiteUpdate } from "./blog";

export type RoleStatus = "draft" | "open" | "closed";
export type ApplicationStatus = "new" | "reviewing" | "shortlisted" | "interview" | "offered" | "hired" | "rejected";

export const ROLE_STATUSES: { value: RoleStatus; label: string; badge: string }[] = [
  { value: "draft", label: "Draft", badge: "badge-2" },
  { value: "open", label: "Open", badge: "badge-3" },
  { value: "closed", label: "Closed", badge: "badge-0" },
];
export const APPLICATION_STATUSES: { value: ApplicationStatus; label: string; badge: string }[] = [
  { value: "new", label: "New", badge: "badge-1" },
  { value: "reviewing", label: "Reviewing", badge: "badge-2" },
  { value: "shortlisted", label: "Shortlisted", badge: "badge-2" },
  { value: "interview", label: "Interview", badge: "badge-2" },
  { value: "offered", label: "Offered", badge: "badge-3" },
  { value: "hired", label: "Hired", badge: "badge-3" },
  { value: "rejected", label: "Rejected", badge: "badge-0" },
];
export const roleStatus = (s: RoleStatus) => ROLE_STATUSES.find((x) => x.value === s) ?? ROLE_STATUSES[0];
export const appStatus = (s: ApplicationStatus) => APPLICATION_STATUSES.find((x) => x.value === s) ?? APPLICATION_STATUSES[0];

export interface RoleSummary {
  id: number;
  slug: string;
  title: string;
  department: string | null;
  location: string | null;
  employmentType: string | null;
  workMode: string | null;
  summary: string;
  status: RoleStatus;
  openedAt: string | null;
  updatedAt: string;
  applicationCount?: number;
}

export interface Role extends RoleSummary {
  descriptionMd: string;
}

export interface RoleForm {
  title: string;
  slug: string;
  department: string;
  location: string;
  employmentType: string;
  workMode: string;
  summary: string;
  descriptionMd: string;
  status: RoleStatus;
}

export interface Application {
  id: number;
  roleId: number | null;
  roleTitle: string;
  roleSlug: string | null;
  name: string;
  email: string;
  phone: string;
  location: string | null;
  experience: string | null;
  resumeUrl: string;
  linkedinUrl: string | null;
  portfolioUrl: string | null;
  message: string | null;
  status: ApplicationStatus;
  notes: string | null;
  alertError: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationFilters {
  page: number;
  limit: number;
  status: string;
  roleId: string;
  search: string;
}

interface Pagination { page: number; limit: number; total: number; pages: number; hasPrev: boolean; hasNext: boolean }
type SavedRole = { data: Role; siteUpdate: SiteUpdate };

const keys = {
  roles: ["careers", "roles"] as const,
  role: (id: number) => ["careers", "roles", id] as const,
  apps: ["careers", "applications"] as const,
};

const query = (o: Record<string, string | number>) =>
  new URLSearchParams(Object.entries(o).filter(([, v]) => v !== "").map(([k, v]) => [k, String(v)])).toString();

export function useRoles(filters: { status: string; search: string } = { status: "", search: "" }) {
  return useQuery({
    queryKey: [...keys.roles, filters],
    queryFn: () => api<{ data: RoleSummary[] }>(`/admin/careers/roles?${query(filters)}`).then((r) => r.data),
  });
}

export function useRole(id: number | null) {
  return useQuery({
    queryKey: keys.role(id ?? 0),
    queryFn: () => api<{ data: Role }>(`/admin/careers/roles/${id}`).then((r) => r.data),
    enabled: !!id,
  });
}

export function useSaveRole(id: number | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (form: RoleForm) =>
      api<SavedRole>(id ? `/admin/careers/roles/${id}` : "/admin/careers/roles", {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(form),
      }),
    onSuccess: (r) => {
      qc.invalidateQueries({ queryKey: keys.roles });
      qc.setQueryData(keys.role(r.data.id), r.data);
    },
  });
}

export function useSetRoleStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: RoleStatus }) =>
      api<SavedRole>(`/admin/careers/roles/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.roles }),
  });
}

export function useDeleteRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api<{ siteUpdate: SiteUpdate }>(`/admin/careers/roles/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["careers"] }),
  });
}

export const previewRole = (descriptionMd: string) =>
  api<{ data: { html: string } }>("/admin/careers/roles/preview", {
    method: "POST",
    body: JSON.stringify({ descriptionMd }),
  }).then((r) => r.data);

export const fetchApplications = (f: ApplicationFilters) =>
  api<{ data: Application[]; pagination: Pagination }>(`/admin/careers/applications?${query({ ...f })}`);

export interface ApplicationStats { total: number; byStatus: Record<string, number>; byRole: { roleTitle: string; count: number }[] }

export function useApplicationStats() {
  return useQuery({
    queryKey: [...keys.apps, "stats"],
    queryFn: () => api<{ data: ApplicationStats }>("/admin/careers/applications/stats").then((r) => r.data),
  });
}

export function useApplications(filters: ApplicationFilters) {
  return useQuery({
    queryKey: [...keys.apps, filters],
    queryFn: () => fetchApplications(filters),
    placeholderData: keepPreviousData,
  });
}

export function useUpdateApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...patch }: { id: number; status?: ApplicationStatus; notes?: string | null }) =>
      api<{ data: Application }>(`/admin/careers/applications/${id}`, { method: "PATCH", body: JSON.stringify(patch) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.apps }),
  });
}

export function useDeleteApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api(`/admin/careers/applications/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["careers"] }),
  });
}
