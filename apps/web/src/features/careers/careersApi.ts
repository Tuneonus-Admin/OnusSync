// Open roles are read from the TuneOnus API at build time (the site is a static export).
// Opening, editing or closing a role in the admin dashboard calls the Vercel Deploy Hook, which rebuilds the site.

export interface RoleSummary {
  slug: string;
  title: string;
  department: string | null;
  location: string | null;
  employmentType: string | null;
  workMode: string | null;
  summary: string;
  openedAt: string;
  updatedAt: string;
}

export interface Role extends RoleSummary {
  descriptionHtml: string;
}

const apiUrl = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');
const isProdBuild = process.env.NODE_ENV === 'production';
export const ROLE_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Same rules as the blog: no API URL means no roles; a failing API stops a production build,
// so Vercel keeps the last good site.
async function getJson<T>(path: string): Promise<T | null> {
  if (!apiUrl) return null;
  try {
    const res = await fetch(`${apiUrl}/api/careers${path}`, { signal: AbortSignal.timeout(15_000) });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Careers API answered ${res.status}`);
    return ((await res.json()) as { data: T }).data;
  } catch (e) {
    if (isProdBuild) throw e;
    console.warn(`Careers: could not reach ${apiUrl}/api/careers${path}:`, e instanceof Error ? e.message : e);
    return null;
  }
}

export async function getRoles(): Promise<RoleSummary[]> {
  return (await getJson<RoleSummary[]>('/roles')) ?? [];
}

export async function getRole(slug: string): Promise<Role | null> {
  if (!ROLE_SLUG_RE.test(slug)) return null;
  return getJson<Role>(`/roles/${slug}`);
}

/** Department, location, type and work mode, without empty values. */
export const roleFacts = (r: RoleSummary) =>
  [r.department, r.location, r.employmentType, r.workMode].filter((v): v is string => !!v);

export interface ApplicationValues {
  name: string;
  email: string;
  phone: string;
  location: string;
  experience: string;
  resumeUrl: string;
  linkedinUrl: string;
  portfolioUrl: string;
  message: string;
  website: string;
}

export class ApplyError extends Error {
  constructor(message: string, public fields: Record<string, string> = {}) {
    super(message);
  }
}

export async function submitApplication(roleSlug: string, values: ApplicationValues, turnstileToken = ''): Promise<void> {
  if (!apiUrl) throw new ApplyError('Online applications are not set up yet. Please email us instead.');
  let res: Response;
  try {
    res = await fetch(`${apiUrl}/api/careers/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...values, roleSlug, turnstileToken }),
    });
  } catch {
    throw new ApplyError('Could not reach the server. Please check your connection and try again.');
  }
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string; fields?: Record<string, string> };
    throw new ApplyError(data.error || 'Something went wrong. Please try again.', data.fields);
  }
}
