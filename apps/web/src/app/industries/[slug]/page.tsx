import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import IndustryPage from '@/features/industries/IndustryPage';
import { industryPages, industriesBySlug } from '@/features/industries/content';
import { JsonLd } from '@/shared/seo/JsonLd';
import { createPageMetadata } from '@/shared/seo/metadata';
import { absoluteUrl, siteConfig } from '@/shared/lib/site';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return industryPages.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const industry = industriesBySlug[slug];
  if (!industry) return {};
  return createPageMetadata(industry.title, industry.description, `/industries/${industry.slug}`);
}

export default async function IndustryRoute({ params }: Props) {
  const { slug } = await params;
  const industry = industriesBySlug[slug];
  if (!industry) notFound();
  const url = absoluteUrl(`/industries/${industry.slug}`);
  return (
    <>
      <JsonLd data={[
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: siteConfig.url },
            { '@type': 'ListItem', position: 2, name: 'Industries', item: absoluteUrl('/industries') },
            { '@type': 'ListItem', position: 3, name: industry.shortName, item: url },
          ],
        },
        {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: industry.name,
          description: industry.description,
          url,
          provider: { '@id': `${siteConfig.url}/#organization` },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: industry.faqs.map(({ question, answer }) => ({
            '@type': 'Question',
            name: question,
            acceptedAnswer: { '@type': 'Answer', text: answer },
          })),
        },
      ]} />
      <IndustryPage industry={industry} />
    </>
  );
}
