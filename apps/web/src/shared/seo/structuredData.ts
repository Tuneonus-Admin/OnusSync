import type { AppItem } from '@/features/products/content/apps';
import { absoluteUrl, siteConfig } from '@/shared/lib/site';

const appCategories: Record<string, string> = {
  paisiq: 'FinanceApplication',
  tunestack: 'BusinessApplication',
  onusfit: 'HealthApplication',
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
