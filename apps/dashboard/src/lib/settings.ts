"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";

export type TemplateKey = "lead_autoreply" | "lead_alert" | "careers_alert" | "invoice_email";

export interface EmailTemplate {
  key: TemplateKey;
  label: string;
  description: string;
  placeholders: string[];
  isAlert: boolean;
  defaultRecipients: string;
  enabled: boolean;
  subject: string;
  body: string;
  recipients: string;
  isDefault: boolean;
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface EmailSettings {
  templates: EmailTemplate[];
  from: string;
  emailConfigured: boolean;
  migrated: boolean;
}

export type TemplateForm = Pick<EmailTemplate, "enabled" | "subject" | "body" | "recipients">;

export const CURRENCIES = ["INR", "USD", "EUR", "GBP", "AED", "SGD", "AUD", "CAD"] as const;
export type Currency = (typeof CURRENCIES)[number];

export interface Company {
  name: string;
  address: string;
  email: string;
  phone: string;
  website: string;
  gstin: string;
  pan: string;
  sacCode: string;
  bankDetails: string;
  invoicePrefix: string;
  defaultCurrency: Currency;
  defaultTaxLabel: string;
  defaultTaxPercent: number;
  defaultNotes: string;
}

const keys = { email: ["settings", "email"] as const, company: ["settings", "company"] as const };

export function useEmailSettings() {
  return useQuery({
    queryKey: keys.email,
    queryFn: () => api<{ data: EmailSettings }>("/admin/settings/email").then((r) => r.data),
  });
}

export function useSaveTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ key, form }: { key: TemplateKey; form: TemplateForm }) =>
      api<{ data: EmailTemplate }>(`/admin/settings/email/${key}`, { method: "PUT", body: JSON.stringify(form) }).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.email }),
  });
}

export function useResetTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (key: TemplateKey) =>
      api<{ data: EmailTemplate }>(`/admin/settings/email/${key}`, { method: "DELETE" }).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.email }),
  });
}

export function useCompany() {
  return useQuery({
    queryKey: keys.company,
    queryFn: () => api<{ data: Company }>("/admin/settings/company").then((r) => r.data),
  });
}

export function useSaveCompany() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (c: Company) =>
      api<{ data: Company }>("/admin/settings/company", { method: "PUT", body: JSON.stringify(c) }).then((r) => r.data),
    onSuccess: (c) => qc.setQueryData(keys.company, c),
  });
}

// Fills {{placeholders}} with sample values for the preview. The API does the real fill.
const SAMPLE: Record<string, string> = {
  id: "42", name: "Sample Person", email: "person@example.com", phone: "+91 90000 00000", message: "Hello, I need a website.",
  page: "/contact", role: "Frontend Developer", location: "Chennai", experience: "2 years", resume: "https://example.com/resume",
  linkedin: "https://example.com/profile", portfolio: "https://example.com/work", client: "Sample Client",
  number: "INV/2026-27/0001", total: "INR 11,800.00", issue_date: "13 Dec 2026", due_date: "27 Dec 2026", company: "TuneOnus",
};
export const fillSample = (text: string) =>
  text.replace(/\{\{\s*([a-z_]+)\s*\}\}/g, (m, k: string) => SAMPLE[k] ?? m);
