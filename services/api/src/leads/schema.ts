import { z } from 'zod';

const clean = (max: number) => z.string().trim().max(max);

export const leadSchema = z.object({
  name: clean(100).min(2, 'Please enter your name.'),
  email: clean(254).pipe(z.email('Please enter a valid email address.')),
  countryCode: z.string().trim().regex(/^\+\d{1,4}(-\d{1,4})?$/, 'Please choose a country code.'),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s()-]/g, ''))
    .pipe(z.string().regex(/^\d{6,14}$/, 'Please enter a valid phone number.')),
  // Optional on the API so older forms keep working; the website form requires service.
  service: clean(60).optional(),
  foundUs: clean(60).optional(),
  message: clean(2000).min(10, 'Please tell us a little more (at least 10 characters).'),
  source: clean(60).optional(),
  pagePath: clean(200).optional(),
  // Honeypot: real people never see or fill this field.
  website: z.string().optional(),
});

export type LeadInput = z.infer<typeof leadSchema>;

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form');
    out[key] ??= issue.message;
  }
  return out;
}
