"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, download } from "./api";
import type { Currency } from "./settings";

export type InvoiceStatus = "draft" | "sent" | "paid";
export const INVOICE_STATUSES: { value: InvoiceStatus; label: string; badge: string }[] = [
  { value: "draft", label: "Draft", badge: "badge-2" },
  { value: "sent", label: "Sent", badge: "badge-1" },
  { value: "paid", label: "Paid", badge: "badge-3" },
];
export const invoiceStatus = (s: InvoiceStatus) => INVOICE_STATUSES.find((x) => x.value === s) ?? INVOICE_STATUSES[0];

export interface InvoiceItem { description: string; details: string; quantity: number; rate: number }

export interface InvoiceForm {
  issueDate: string;
  dueDate: string;
  clientName: string;
  clientBusiness: string;
  clientEmail: string;
  clientPhone: string;
  clientAddress: string;
  clientGstin: string;
  currency: Currency;
  items: InvoiceItem[];
  taxLabel: string;
  taxPercent: number;
  discountType: "amount" | "percent";
  discountValue: number;
  notes: string;
  status: InvoiceStatus;
}

export interface Invoice extends Omit<InvoiceForm, "dueDate" | "clientBusiness" | "clientEmail" | "clientPhone" | "clientAddress" | "clientGstin" | "notes"> {
  id: number;
  number: string;
  dueDate: string | null;
  clientBusiness: string | null;
  clientEmail: string | null;
  clientPhone: string | null;
  clientAddress: string | null;
  clientGstin: string | null;
  notes: string | null;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
  sentAt: string | null;
  paidAt: string | null;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

interface Pagination { page: number; limit: number; total: number; pages: number; hasPrev: boolean; hasNext: boolean }
export interface InvoiceFilters { page: number; status: string; search: string }

const keys = { all: ["invoices"] as const, one: (id: number) => ["invoices", id] as const };
const query = (o: Record<string, string | number>) =>
  new URLSearchParams(Object.entries(o).filter(([, v]) => v !== "").map(([k, v]) => [k, String(v)])).toString();

export function useInvoices(f: InvoiceFilters) {
  return useQuery({
    queryKey: [...keys.all, f],
    queryFn: () => api<{ data: Invoice[]; pagination: Pagination }>(`/admin/invoices?${query({ ...f, limit: 20 })}`),
    placeholderData: keepPreviousData,
  });
}

export interface InvoiceStats {
  count: number;
  byStatus: Record<InvoiceStatus, number>;
  byCurrency: { currency: string; total: string; paid: string }[];
}

export function useInvoiceStats() {
  return useQuery({
    queryKey: [...keys.all, "stats"],
    queryFn: () => api<{ data: InvoiceStats }>("/admin/invoices/stats").then((r) => r.data),
  });
}

export function useInvoice(id: number | null) {
  return useQuery({
    queryKey: keys.one(id ?? 0),
    queryFn: () => api<{ data: Invoice }>(`/admin/invoices/${id}`).then((r) => r.data),
    enabled: !!id,
  });
}

export function useSaveInvoice(id: number | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (form: InvoiceForm) =>
      api<{ data: Invoice }>(id ? `/admin/invoices/${id}` : "/admin/invoices", {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(form),
      }).then((r) => r.data),
    onSuccess: (inv) => {
      qc.invalidateQueries({ queryKey: keys.all });
      qc.setQueryData(keys.one(inv.id), inv);
    },
  });
}

export function useSetInvoiceStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: InvoiceStatus }) =>
      api<{ data: Invoice }>(`/admin/invoices/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }),
  });
}

export function useEmailInvoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      api<{ data: Invoice; message: string }>(`/admin/invoices/${id}/email`, { method: "POST" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }),
  });
}

export function useDeleteInvoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api(`/admin/invoices/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }),
  });
}

export const downloadInvoicePdf = (inv: { id: number; number: string }) =>
  download(`/admin/invoices/${inv.id}/pdf`, `Invoice-${inv.number.replace(/[^A-Za-z0-9-]+/g, "-")}.pdf`);

// Same math as the API (whole paise/cents), for the live totals while editing.
const cents = (n: number) => Math.round((Number(n) || 0) * 100);
export function computeTotals(f: Pick<InvoiceForm, "items" | "taxPercent" | "discountType" | "discountValue">) {
  const subtotal = f.items.reduce((s, i) => s + Math.round((Number(i.quantity) || 0) * cents(i.rate)), 0);
  const discount = Math.min(subtotal, f.discountType === "percent"
    ? Math.round((subtotal * (Number(f.discountValue) || 0)) / 100) : cents(f.discountValue));
  const tax = Math.round(((subtotal - discount) * (Number(f.taxPercent) || 0)) / 100);
  return { subtotal: subtotal / 100, discount: discount / 100, tax: tax / 100, total: (subtotal - discount + tax) / 100 };
}

export const money = (n: number, currency: string) =>
  `${currency} ${new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)}`;

export const formatDay = (iso: string | null) => {
  if (!iso) return "-";
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
};

// Today in India, as YYYY-MM-DD.
export const todayIso = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
export const addDays = (iso: string, days: number) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
