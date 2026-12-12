import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ServicePage from '@/features/services/ServicePage';
import { JsonLd } from '@/shared/seo/JsonLd';
import { servicesBySlug } from '@/features/services/content/services';
import { citiesBySlug, cityServicePairs } from '@/features/services/content/cities';
import { createPageMetadata } from '@/shared/seo/metadata';
import { serviceJsonLd } from '@/shared/seo/structuredData';

type Props = { params: Promise<{ slug: string; city: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return cityServicePairs;
}

function resolve(slug: string, citySlug: string) {
  const service = servicesBySlug[slug];
  const city = citiesBySlug[citySlug];
  if (!service || !city || !city.services.includes(slug)) return null;
  return { service, city };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, city: citySlug } = await params;
  const page = resolve(slug, citySlug);
  if (!page) return {};
  const { service, city } = page;
  return createPageMetadata(
    `${service.shortName} in ${city.name}, ${city.region}`,
    `${service.shortName} by TuneOnus for teams in ${city.name}. ${city.intro}`.slice(0, 160),
    `/services/${service.slug}/${city.slug}`,
  );
}

export default async function CityServiceRoute({ params }: Props) {
  const { slug, city: citySlug } = await params;
  const page = resolve(slug, citySlug);
  if (!page) notFound();
  return (
    <>
      <JsonLd data={serviceJsonLd(page.service, page.city)} />
      <ServicePage service={page.service} city={page.city} />
    </>
  );
}
