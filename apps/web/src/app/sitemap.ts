import type { MetadataRoute } from 'next'
import { absoluteUrl, siteConfig } from '@/shared/lib/site';
import { servicePages } from '@/features/services/content/services';
import { cityServicePairs } from '@/features/services/content/cities';
import { caseStudies } from '@/features/case-studies/content/caseStudies';
import { categorySlug, getPosts } from '@/features/blog/blogApi';
import { industryPages } from '@/features/industries/content';
import { getRoles } from '@/features/careers/careersApi';
export const dynamic = 'force-static';
 
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date(siteConfig.lastUpdated);
  const [posts, roles] = await Promise.all([getPosts(), getRoles()]);
  const entries: MetadataRoute.Sitemap = [
    { url: absoluteUrl('/'), changeFrequency: 'monthly', priority: 1 },
    { url: absoluteUrl('/about'), changeFrequency: 'monthly', priority: 0.7 },
    { url: absoluteUrl('/contact-us'), changeFrequency: 'yearly', priority: 0.7 },
    { url: absoluteUrl('/services'), changeFrequency: 'monthly', priority: 0.9 },
    ...servicePages.map(({ slug }) => ({
      url: absoluteUrl(`/services/${slug}`),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    ...cityServicePairs.map(({ slug, city }) => ({
      url: absoluteUrl(`/services/${slug}/${city}`),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    { url: absoluteUrl('/industries'), changeFrequency: 'monthly', priority: 0.8 },
    ...industryPages.map(({ slug }) => ({
      url: absoluteUrl(`/industries/${slug}`),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    { url: absoluteUrl('/case-studies'), changeFrequency: 'monthly', priority: 0.8 },
    ...caseStudies.map(({ slug }) => ({
      url: absoluteUrl(`/case-studies/${slug}`),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    { url: absoluteUrl('/apps'), changeFrequency: 'monthly', priority: 0.7 },
    { url: absoluteUrl('/apps/tunestack'), changeFrequency: 'monthly', priority: 0.5 },
    { url: absoluteUrl('/apps/paisiq'), changeFrequency: 'yearly', priority: 0.3 },
    { url: absoluteUrl('/apps/fitonus'), changeFrequency: 'monthly', priority: 0.5 },
    { url: absoluteUrl('/privacy'), changeFrequency: 'yearly', priority: 0.2 },
    { url: absoluteUrl('/privacy/paisiq'), changeFrequency: 'yearly', priority: 0.2 },
    { url: absoluteUrl('/privacy/tunestack'), changeFrequency: 'yearly', priority: 0.2 },
    { url: absoluteUrl('/privacy/fitonus'), changeFrequency: 'yearly', priority: 0.3 },
    { url: absoluteUrl('/fitonus/terms'), changeFrequency: 'yearly', priority: 0.3 },
    { url: absoluteUrl('/fitonus/delete-account'), changeFrequency: 'yearly', priority: 0.3 },
    { url: absoluteUrl('/fitonus/support'), changeFrequency: 'yearly', priority: 0.3 },
    { url: absoluteUrl('/terms'), changeFrequency: 'yearly', priority: 0.2 },
  ];
  const blog: MetadataRoute.Sitemap = [
    { url: absoluteUrl('/blog'), changeFrequency: 'weekly', priority: 0.7, lastModified: posts[0] ? new Date(posts[0].updatedAt) : lastModified },
    ...[...new Set(posts.map((p) => p.category).filter((c): c is string => !!c))].map((c) => ({
      url: absoluteUrl(`/blog/category/${categorySlug(c)}`),
      changeFrequency: 'weekly' as const,
      priority: 0.5,
    })),
    ...posts.map((post) => ({
      url: absoluteUrl(`/blog/${post.slug}`),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
      lastModified: new Date(post.updatedAt),
    })),
  ];
  const careers: MetadataRoute.Sitemap = [
    { url: absoluteUrl('/careers'), changeFrequency: 'weekly', priority: 0.5, lastModified: roles.length ? new Date(Math.max(...roles.map((r) => Date.parse(r.updatedAt)))) : lastModified },
    ...roles.map((role) => ({
      url: absoluteUrl(`/careers/${role.slug}`),
      changeFrequency: 'weekly' as const,
      priority: 0.5,
      lastModified: new Date(role.updatedAt),
    })),
  ];
  return [...entries.map((entry) => ({ ...entry, lastModified })), ...blog, ...careers];
}
