"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";

export type LeadStatus = 0 | 1 | 2 | 3;

export const STATUSES: { value: LeadStatus; label: string }[] = [
  { value: 1, label: "New" },
  { value: 2, label: "Contacted" },
  { value: 3, label: "Converted" },
  { value: 0, label: "Cancelled" },
];
export const statusLabel = (s: number) => STATUSES.find((x) => x.value === s)?.label ?? "Unknown";

export interface Lead {
  id: number;
  name: string;
  email: string;
  mobile: string;
  message: string;
  source: string | null;
  pagePath: string | null;
  service: string | null;
  foundUs: string | null;
  status: LeadStatus;
  assignedTo: string | null;
  nextFollowUpAt: string | null;
  alertStatus: string;
  autoreplyStatus: string;
  createdAt: string;
}

export interface HistoryEntry {
  id: number;
  status: LeadStatus;
  changedBy: string;
  assignedTo: string | null;
  note: string | null;
  followUpDate: string | null;
  changedAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface LeadFilters {
  page: number;
  limit: number;
  status: string;
  source: string;
  pagePath: string;
  searchTerm: string;
  sortBy: "newest" | "oldest";
}

export interface StatusUpdate {
  status: LeadStatus;
  assignedTo: string | null;
  note: string | null;
  followUpDate: string | null;
}

export type TrendRange = "7days" | "30days" | "yearly";

const keys = {
  leads: ["leads"] as const,
  history: (id: number) => ["lead-history", id] as const,
  dashboard: ["dashboard"] as const,
};

const qs = (o: object) =>
  new URLSearchParams(
    Object.entries(o).filter(([, v]) => v !== "" && v !== undefined).map(([k, v]) => [k, String(v)]),
  ).toString();

export function useLeads(filters: LeadFilters) {
  return useQuery({
    queryKey: [...keys.leads, filters],
    queryFn: () => api<{ data: Lead[]; pagination: Pagination }>(`/admin/leads?${qs(filters)}`),
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
  });
}

export function useLeadHistory(id: number) {
  return useQuery({
    queryKey: keys.history(id),
    queryFn: () => api<{ data: HistoryEntry[] }>(`/admin/leads/${id}/history`).then((r) => r.data),
  });
}

function useInvalidateLeads() {
  const qc = useQueryClient();
  return (id: number) => {
    qc.invalidateQueries({ queryKey: keys.leads });
    qc.invalidateQueries({ queryKey: keys.dashboard });
    qc.invalidateQueries({ queryKey: keys.history(id) });
  };
}

export function useAddStatus(id: number) {
  const invalidate = useInvalidateLeads();
  return useMutation({
    mutationFn: (body: StatusUpdate) =>
      api<{ data: Lead }>(`/admin/leads/${id}`, { method: "PATCH", body: JSON.stringify(body) }).then((r) => r.data),
    onSuccess: () => invalidate(id),
  });
}

export function useDeleteHistory(id: number) {
  const invalidate = useInvalidateLeads();
  return useMutation({
    mutationFn: (historyId: number) =>
      api<{ data: Lead }>(`/admin/leads/${id}/history/${historyId}`, { method: "DELETE" }).then((r) => r.data),
    onSuccess: () => invalidate(id),
  });
}

export interface DashboardStats {
  total: number;
  new: number;
  contacted: number;
  converted: number;
  cancelled: number;
  responseRate: number;
  conversionRate: number;
}
export interface Slice {
  name: string;
  count: number;
}
export interface DashboardCharts {
  statusDistribution: { name: string; value: number }[];
  sourceBreakdown: Slice[];
  pageBreakdown: Slice[];
  emailAlerts: { name: string; value: number }[];
}

export const useDashboardStats = () =>
  useQuery({
    queryKey: [...keys.dashboard, "stats"],
    queryFn: () => api<{ stats: DashboardStats }>("/admin/dashboard/stats").then((r) => r.stats),
  });

export const useDashboardCharts = () =>
  useQuery({
    queryKey: [...keys.dashboard, "charts"],
    queryFn: () => api<{ charts: DashboardCharts }>("/admin/dashboard/charts").then((r) => r.charts),
  });

export const useDashboardTrend = (range: TrendRange) =>
  useQuery({
    queryKey: [...keys.dashboard, "trend", range],
    queryFn: () =>
      api<{ trend: { day: string; submissions: number }[] }>(`/admin/dashboard/trend?range=${range}`).then((r) => r.trend),
    placeholderData: keepPreviousData,
  });

export const formatDateTime = (d: string | null) =>
  d ? new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "-";
