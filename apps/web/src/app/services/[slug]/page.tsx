import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ServicePage from '@/features/services/ServicePage';
import { JsonLd } from '@/shared/seo/JsonLd';
import { servicePages, servicesBySlug } from '@/features/services/content/services';
import { createPageMetadata } from '@/shared/seo/metadata';
import { serviceJsonLd } from '@/shared/seo/structuredData';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return servicePages.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = servicesBySlug[slug];
  if (!service) return {};
  return createPageMetadata(service.title, service.description, `/services/${service.slug}`);
}

export default async function ServiceRoute({ params }: Props) {
  const { slug } = await params;
  const service = servicesBySlug[slug];
  if (!service) notFound();
  return (
    <>
      <JsonLd data={serviceJsonLd(service)} />
      <ServicePage service={service} />
    </>
  );
}
