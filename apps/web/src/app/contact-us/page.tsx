import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/shared/layout/Navbar';
import Footer from '@/shared/layout/Footer';
import SocialLinks from '@/shared/ui/SocialLinks';
import { buttonClassName } from '@/shared/ui/Button';
import { JsonLd } from '@/shared/seo/JsonLd';
import { createPageMetadata } from '@/shared/seo/metadata';
import { siteConfig } from '@/shared/lib/site';
import { engineeringPrinciples } from '@/features/home/WhyTuneOnus';
import ContactForm from '@/features/contact/ContactForm';
import { contactSteps } from '@/features/contact/contactPageContent';
import styles from '@/features/contact/ContactPage.module.css';

// Only details already on the site are shown. Open items: features/contact/contactPageContent.ts
const description =
  'Contact TuneOnus about an AI product, web or mobile app, SaaS platform or backend project. Share your goal and we reply within one business day.';

export const metadata: Metadata = {
  ...createPageMetadata('Contact Us', description, '/contact-us'),
  title: { absolute: 'Contact TuneOnus | Discuss Your Software Project' },
};

const whatsappNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '').replace(/\D/g, '');

export default function ContactPage() {
  return (
    <>
      <JsonLd data={[
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: siteConfig.url },
            { '@type': 'ListItem', position: 2, name: 'Contact', item: `${siteConfig.url}/contact-us` },
          ],
        },
        {
          '@context': 'https://schema.org',
          '@type': 'ContactPage',
          name: 'Contact TuneOnus',
          url: `${siteConfig.url}/contact-us`,
          mainEntity: { '@type': 'Organization', name: siteConfig.name, url: siteConfig.url, email: siteConfig.email },
        },
      ]} />
      <Navbar />
      <main className={`section ${styles.page}`}>
        <div className="container">
          <section className={styles.hero} aria-labelledby="contact-title">
            <div className={styles.intro}>
              <p className={styles.eyebrow}>Contact us</p>
              <h1 id="contact-title" className={styles.title}>Let&apos;s build your <span className="text-gradient">next product.</span></h1>
              <p className={styles.lead}>
                Have an idea, a product that needs a hand, or a technical question? Tell us where you are and what you need.
                We reply within one business day.
              </p>
              <div className={styles.actions}>
                <a href={`mailto:${siteConfig.email}`} className={buttonClassName('primary', 'lg')}>Email us</a>
                <Link href="/case-studies" className={buttonClassName('outline', 'lg')}>See our work</Link>
              </div>
            </div>
            <div id="contact-form" className={styles.formCard}>
              <h2>Tell us about your project</h2>
              <ContactForm idPrefix="page" source="contact-page" />
            </div>
          </section>

          <section className={styles.block} aria-labelledby="why-title">
            <div className={styles.blockHead}>
              <h2 id="why-title">Why teams work with TuneOnus</h2>
              <p>Product thinking and practical engineering, from the first call to launch and beyond.</p>
            </div>
            <div className={`${styles.grid} ${styles.grid3}`}>
              {engineeringPrinciples.slice(0, 3).map((p) => (
                <div key={p.title} className={styles.card}>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className={styles.block} aria-labelledby="next-title">
            <div className={styles.blockHead}>
              <h2 id="next-title">What happens next</h2>
              <p>No full specification needed to start.</p>
            </div>
            <ol className={`${styles.grid} ${styles.grid3} ${styles.steps}`}>
              {contactSteps.map((s, i) => (
                <li key={s.title} className={styles.card}>
                  <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className={`${styles.block} ${styles.reach}`} aria-labelledby="reach-title">
            <div className={styles.blockHead}>
              <h2 id="reach-title">Other ways to reach us</h2>
              <p>Prefer email or chat? Use whichever is easiest for you.</p>
              <SocialLinks />
            </div>
            <div className={styles.grid}>
              <a href={`mailto:${siteConfig.email}`} className={styles.card}>
                <span className={styles.label}>Email</span>
                <span className={styles.value}>{siteConfig.email}</span>
              </a>
              {whatsappNumber ? (
                <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener noreferrer" className={styles.card}>
                  <span className={styles.label}>WhatsApp</span>
                  <span className={styles.value}>Chat with us</span>
                </a>
              ) : null}
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
