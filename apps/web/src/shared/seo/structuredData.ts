import type { AppItem } from '@/features/products/content/apps';
import { absoluteUrl, siteConfig } from '@/shared/lib/site';

const appCategories: Record<string, string> = {
  paisiq: 'FinanceApplication',
  tunestack: 'BusinessApplication',
  fitonus: 'HealthApplication',
};

/** MobileApplication + BreadcrumbList structured data for an app detail page. */
export function appJsonLd(app: AppItem) {
  const url = absoluteUrl(app.detailsPath);
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteConfig.url },
        { '@type': 'ListItem', position: 2, name: 'Apps', item: absoluteUrl('/apps') },
        { '@type': 'ListItem', position: 3, name: app.name, item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'MobileApplication',
      name: app.name,
      description: app.description,
      url,
      image: absoluteUrl(app.icon),
      operatingSystem: 'Android',
      applicationCategory: appCategories[app.slug] ?? 'UtilitiesApplication',
      ...(app.playStoreUrl ? { installUrl: app.playStoreUrl, downloadUrl: app.playStoreUrl } : {}),
      author: { '@id': `${siteConfig.url}/#organization` },
      publisher: { '@id': `${siteConfig.url}/#organization` },
    },
  ];
}

type CaseStudyLike = { slug: string; name: string; headline: string; summary: string; image?: { src: string } };

/** CollectionPage + ItemList structured data for the case studies list. */
export function caseStudyListJsonLd(studies: CaseStudyLike[]) {
  const url = absoluteUrl('/case-studies');
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteConfig.url },
        { '@type': 'ListItem', position: 2, name: 'Case Studies', item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'TuneOnus Case Studies',
      url,
      publisher: { '@id': `${siteConfig.url}/#organization` },
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: studies.map((study, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: study.name,
          url: absoluteUrl(`/case-studies/${study.slug}`),
        })),
      },
    },
  ];
}

/** Article + BreadcrumbList structured data for one case study page. */
export function caseStudyJsonLd(study: CaseStudyLike) {
  const url = absoluteUrl(`/case-studies/${study.slug}`);
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteConfig.url },
        { '@type': 'ListItem', position: 2, name: 'Case Studies', item: absoluteUrl('/case-studies') },
        { '@type': 'ListItem', position: 3, name: study.name, item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: `${study.name}: ${study.headline}`,
      description: study.summary,
      url,
      mainEntityOfPage: url,
      image: absoluteUrl(study.image?.src ?? siteConfig.ogImage),
      about: { '@type': 'SoftwareApplication', name: study.name },
      author: { '@id': `${siteConfig.url}/#organization` },
      publisher: { '@id': `${siteConfig.url}/#organization` },
    },
  ];
}

type ServiceLike = { slug: string; name: string; shortName: string; description: string; faqs: { question: string; answer: string }[] };
type CityLike = { slug: string; name: string; region: string; country: string; faqs?: { question: string; answer: string }[] };

/** BreadcrumbList + Service + FAQPage for a service page, optionally for one city. */
export function serviceJsonLd(service: ServiceLike, city?: CityLike) {
  const servicePath = `/services/${service.slug}`;
  const url = absoluteUrl(city ? `${servicePath}/${city.slug}` : servicePath);
  const faqs = [...service.faqs, ...(city?.faqs ?? [])];
  const crumbs = [
    { name: 'Home', item: siteConfig.url },
    { name: 'Services', item: absoluteUrl('/services') },
    { name: service.shortName, item: absoluteUrl(servicePath) },
    ...(city ? [{ name: city.name, item: url }] : []),
  ];
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((crumb, index) => ({ '@type': 'ListItem', position: index + 1, ...crumb })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: city ? `${service.shortName} in ${city.name}` : service.name,
      description: service.description,
      url,
      provider: { '@id': `${siteConfig.url}/#organization` },
      serviceType: service.shortName,
      ...(city
        ? {
            areaServed: {
              '@type': 'City',
              name: city.name,
              containedInPlace: { '@type': 'AdministrativeArea', name: `${city.region}, ${city.country}` },
            },
          }
        : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    },
  ];
}

type BlogPostLike = {
  slug: string; title: string; excerpt: string; coverImageUrl: string | null; category: string | null;
  authorName: string; publishedAt: string; updatedAt: string;
};

/** Blog + BreadcrumbList structured data for /blog. */
export function blogListJsonLd(posts: BlogPostLike[]) {
  const url = absoluteUrl('/blog');
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteConfig.url },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: 'TuneOnus Blog',
      url,
      publisher: { '@id': `${siteConfig.url}/#organization` },
      blogPost: posts.map((post) => ({
        '@type': 'BlogPosting',
        headline: post.title,
        url: absoluteUrl(`/blog/${post.slug}`),
        datePublished: post.publishedAt,
      })),
    },
  ];
}

/** BlogPosting + BreadcrumbList structured data for one post. */
export function blogPostJsonLd(post: BlogPostLike) {
  const url = absoluteUrl(`/blog/${post.slug}`);
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteConfig.url },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: absoluteUrl('/blog') },
        { '@type': 'ListItem', position: 3, name: post.title, item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.excerpt,
      url,
      mainEntityOfPage: url,
      image: post.coverImageUrl ?? absoluteUrl(siteConfig.ogImage),
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      ...(post.category ? { articleSection: post.category } : {}),
      author: { '@type': 'Person', name: post.authorName },
      publisher: { '@id': `${siteConfig.url}/#organization` },
    },
  ];
}
