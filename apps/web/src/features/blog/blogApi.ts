// Blog posts are read from the TuneOnus API at build time (the site is a static export).
// Publishing in the admin dashboard calls a Vercel Deploy Hook, which rebuilds the site with the new post.

export interface BlogPostSummary {
  slug: string;
  title: string;
  excerpt: string;
  coverImageUrl: string | null;
  coverImageAlt: string | null;
  category: string | null;
  authorName: string;
  readingMinutes: number;
  publishedAt: string;
  updatedAt: string;
}

export interface BlogPost extends BlogPostSummary {
  contentHtml: string;
}

const apiUrl = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');
const isProdBuild = process.env.NODE_ENV === 'production';

// No API URL (local work without the API): the blog is just empty.
// In a production build a failing API stops the build, so Vercel keeps the last good site
// instead of publishing a blog with posts missing.
async function getJson<T>(path: string): Promise<T | null> {
  if (!apiUrl) return null;
  try {
    const res = await fetch(`${apiUrl}/api/blog${path}`, { signal: AbortSignal.timeout(15_000) });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Blog API answered ${res.status}`);
    return ((await res.json()) as { data: T }).data;
  } catch (e) {
    if (isProdBuild) throw e;
    console.warn(`Blog: could not reach ${apiUrl}/api/blog${path}:`, e instanceof Error ? e.message : e);
    return null;
  }
}

export async function getPosts(): Promise<BlogPostSummary[]> {
  return (await getJson<BlogPostSummary[]>('/posts')) ?? [];
}

export async function getPost(slug: string): Promise<BlogPost | null> {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;
  return getJson<BlogPost>(`/posts/${slug}`);
}

export const formatPostDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });

export const categorySlug = (category: string) =>
  category.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'general';
