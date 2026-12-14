export const siteConfig = {
  name: "TuneOnus",
  url: "https://www.tuneonus.com",
  email: "support@tuneonus.com",
  description:
    "TuneOnus is a developer brand building custom AI products, web and mobile applications, SaaS platforms, automation, and backend systems.",
  ogImage: "/og-image.jpg",
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageType: "image/jpeg",
  // Bump this when page content changes, so search engines see a fresh lastmod in the sitemap.
  lastUpdated: "2026-12-13",
  sameAs: [
    "https://www.linkedin.com/in/tuneonus/",
    "https://www.instagram.com/tuneonus",
    "https://www.youtube.com/@TuneOnus",
    "https://x.com/tuneonus",
    "https://github.com/tuneonus",
  ],
} as const;

export function absoluteUrl(path = "/") {
  return new URL(path, siteConfig.url).toString();
}

/** Business WhatsApp number for wa.me links: digits only, with country code. A bare 10-digit Indian number gets 91. */
const whatsappDigits = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '').replace(/\D/g, '');
export const whatsappNumber = whatsappDigits.length === 10 ? `91${whatsappDigits}` : whatsappDigits;
