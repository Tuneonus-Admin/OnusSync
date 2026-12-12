import type { ServiceFaq } from './services';
import { servicesBySlug } from './services';

/**
 * City landing pages for TuneOnus services: /services/[slug]/[city].
 *
 * TODO(TuneOnus): add only the cities you really serve. Each entry needs its own
 * intro text written for that city (no copied or duplicate text across cities),
 * so search engines do not treat the pages as thin duplicates.
 *
 * The route lives in app/services/[slug]/_[city] (the underscore keeps it off,
 * because a static export cannot build a dynamic route with no pages).
 * After adding the first city, rename that folder to [city].
 *
 * Example shape (do not uncomment until the city and text are real):
 * {
 *   slug: 'city-name',
 *   name: 'City Name',
 *   region: 'State or Region',
 *   country: 'Country',
 *   intro: 'Why and how TuneOnus works with teams in this city.',
 *   services: ['web-development', 'mobile-development'],
 *   faqs: [{ question: '...', answer: '...' }],
 * }
 */
export type CityPage = {
  slug: string;
  name: string;
  region: string;
  country: string;
  /** Own words, specific to this city. */
  intro: string;
  /** Service slugs that get a page for this city. */
  services: string[];
  faqs?: ServiceFaq[];
};

export const cityPages: CityPage[] = [];

export const citiesBySlug = Object.fromEntries(
  cityPages.map((city) => [city.slug, city]),
) as Record<string, CityPage>;

/** Every valid service + city pair, for static params and the sitemap. */
export const cityServicePairs = cityPages.flatMap((city) =>
  city.services
    .filter((slug) => servicesBySlug[slug])
    .map((slug) => ({ slug, city: city.slug })),
);

export function citiesForService(serviceSlug: string) {
  return cityPages.filter((city) => city.services.includes(serviceSlug));
}
