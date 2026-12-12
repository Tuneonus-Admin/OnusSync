import { z } from 'zod';

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const ROLE_STATUSES = ['draft', 'open', 'closed'] as const;
export const APPLICATION_STATUSES = ['new', 'reviewing', 'shortlisted', 'interview', 'offered', 'hired', 'rejected'] as const;
export type RoleStatus = (typeof ROLE_STATUSES)[number];
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

const text = (max: number) => z.string().trim().max(max);
// Empty string -> null, so optional fields are stored as NULL.
const optional = (max: number) => text(max).nullable().optional().transform((v) => v || null);
const HTTPS_RE = /^https:\/\/[^\s"'<>]+$/i;
const httpsUrl = (max: number, message: string) => text(max).refine((v) => HTTPS_RE.test(v), message);
const optionalUrl = (max: number, message: string) =>
  optional(max).refine((v) => !v || HTTPS_RE.test(v), message);

// Admin: create or edit a role.
export const roleSchema = z.object({
  title: text(150).min(3, 'Please add a role title.'),
  slug: text(120).toLowerCase().optional().default(''),
  department: optional(80),
  location: optional(100),
  employmentType: optional(40),
  workMode: optional(40),
  summary: text(300).optional().default(''),
  descriptionMd: text(50_000).min(1, 'Please describe the role.'),
  status: z.enum(ROLE_STATUSES).default('draft'),
});
export type RoleBody = z.infer<typeof roleSchema>;

// Public: the apply form on /careers/[slug].
export const applicationSchema = z.object({
  roleSlug: text(120).regex(SLUG_RE, 'Unknown role.'),
  name: text(100).min(2, 'Please enter your name.'),
  email: text(254).pipe(z.email('Please enter a valid email address.')),
  phone: z.string().trim().max(30)
    .refine((v) => /^\+?[\d\s()-]{7,30}$/.test(v) && v.replace(/\D/g, '').length >= 7 && v.replace(/\D/g, '').length <= 15,
      'Please enter a valid phone number.'),
  location: optional(100),
  experience: optional(60),
  resumeUrl: httpsUrl(1000, 'Please add a link to your resume that starts with https://'),
  linkedinUrl: optionalUrl(500, 'LinkedIn link must start with https://'),
  portfolioUrl: optionalUrl(500, 'Portfolio or GitHub link must start with https://'),
  message: optional(2000),
  // Honeypot: real people never see or fill this field.
  website: z.string().optional(),
});
export type ApplicationInput = z.infer<typeof applicationSchema>;

export const applicationUpdateSchema = z.object({
  status: z.enum(APPLICATION_STATUSES).optional(),
  notes: text(5000).nullable().optional().transform((v) => (v === undefined ? undefined : v || null)),
});

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) out[String(issue.path[0] ?? 'form')] ??= issue.message;
  return out;
}
