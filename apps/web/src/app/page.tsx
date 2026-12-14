import type { Metadata } from "next";
import Navbar from "@/shared/layout/Navbar";
import Hero from "@/features/home/Hero";
import Services from "@/features/services/Services";
import AIAgents from "@/features/home/AIAgents";
import Solutions from "@/features/home/Solutions";
import LiveProducts from "@/features/products/LiveProducts";
import FeaturedProjects from "@/features/home/FeaturedProjects";
import WhyTuneOnus from "@/features/home/WhyTuneOnus";
import Process from "@/features/home/Process";
import EngagementModels from "@/features/home/EngagementModels";
import TechStack from "@/features/home/TechStack";
import CTA from "@/features/home/CTA";
import Contact from "@/features/contact/Contact";
import FAQ from "@/features/home/FAQ";
import BlogTeaser from "@/features/home/BlogTeaser";
import Footer from "@/shared/layout/Footer";
import { JsonLd } from "@/shared/seo/JsonLd";
import { absoluteUrl, siteConfig } from "@/shared/lib/site";
import { homeFaqs } from "@/features/home/content/home";
import { servicePages } from "@/features/services/content/services";
import ParticleBackgroundClient from "@/shared/three/ParticleBackgroundClient";

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

export default function Home() {
  return (
    <main style={{ position: 'relative', zIndex: 1, background: 'transparent', overflowX: 'hidden', width: '100%' }}>
      <ParticleBackgroundClient />
      <JsonLd data={[
        {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          '@id': `${siteConfig.url}/#organization`,
          name: siteConfig.name,
          url: siteConfig.url,
          logo: absoluteUrl('/brand-logo.svg'),
          image: absoluteUrl(siteConfig.ogImage),
          description: siteConfig.description,
          email: siteConfig.email,
          sameAs: siteConfig.sameAs,
          contactPoint: {
            '@type': 'ContactPoint',
            contactType: 'sales',
            email: siteConfig.email,
            availableLanguage: ['English'],
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          '@id': `${siteConfig.url}/#website`,
          name: siteConfig.name,
          url: siteConfig.url,
          publisher: { '@id': `${siteConfig.url}/#organization` },
          inLanguage: 'en',
        },
        ...servicePages.map((service) => ({
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: service.name,
          description: service.description,
          serviceType: service.shortName,
          provider: { '@id': `${siteConfig.url}/#organization` },
          url: `${siteConfig.url}/services/${service.slug}`,
        })),
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: homeFaqs.map(({ question, answer }) => ({
            '@type': 'Question',
            name: question,
            acceptedAnswer: { '@type': 'Answer', text: answer },
          })),
        },
      ]} />
      <Navbar />
      <Hero />
      <Services />
      <AIAgents />
      <Solutions />
      <LiveProducts />
      <FeaturedProjects />
      <WhyTuneOnus />
      <Process />
      <EngagementModels />
      <TechStack />
      <CTA />
      <BlogTeaser />
      <FAQ />
      <Contact />
      <Footer />
    </main>
  );
}
