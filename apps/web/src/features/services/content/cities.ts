import type { ServiceFaq } from './services';
import { servicesBySlug } from './services';

/**
 * City landing pages for TuneOnus services: /services/[slug]/[city].
 *
 * TODO(TuneOnus): add only the cities you really serve. Each entry needs its own
 * intro text written for that city (no copied or duplicate text across cities),
 * so search engines do not treat the pages as thin duplicates.
 *
 * Note: a static export cannot build app/services/[slug]/[city] with an empty
 * list, so keep at least one city here (or rename the folder to _[city]).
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

export const cityPages: CityPage[] = [
  {
    slug: 'chennai',
    name: 'Chennai',
    region: 'Tamil Nadu',
    country: 'India',
    intro: 'TuneOnus helps startups and businesses in Chennai plan and build AI features, web and mobile apps, SaaS products and backend systems, from the first idea to launch.',
    services: ['ai-development', 'ai-agent-development', 'web-development', 'mobile-development', 'saas-development', 'backend-api-development'],
    faqs: [
      { question: 'Can a Chennai business work with TuneOnus online?', answer: 'Yes. Planning, progress reviews and handoff can all happen online, at times that suit your team.' },
      { question: 'How does a project with a Chennai team begin?', answer: 'Share your product goal, users, current stage and the help you need through the contact form. TuneOnus replies with questions and a suggested next step.' },
    ],
  },
];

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
