import Link from 'next/link';
import Navbar from '@/shared/layout/Navbar';
import Footer from '@/shared/layout/Footer';
import { ScrollReveal } from '@/shared/ui/ScrollReveal';
import { industryPages } from '@/features/industries/content';
import { createPageMetadata } from '@/shared/seo/metadata';
import styles from '@/features/services/ServicePage.module.css';

const description = 'Industries where TuneOnus builds AI-powered apps: fintech and personal finance, and health and fitness.';

export const metadata = createPageMetadata('Industries We Serve', description, '/industries');

export default function IndustriesPage() {
  return (
    <>
      <Navbar />
      <main className={styles.main}>
        <section className={styles.hero}>
          <div className="container">
            <nav aria-label="Breadcrumb" className={styles.breadcrumbs}>
              <Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Industries</span>
            </nav>
            <div className={styles.heroContent}>
              <span className={styles.eyebrow}>Where we build</span>
              <h1>Industries We Serve</h1>
              <p className={styles.lead}>AI-powered apps for areas where we already ship our own products.</p>
              <p className={styles.intro}>{description}</p>
              <div className={styles.actions}>
                <Link href="/contact-us" className={styles.primaryAction}>Discuss Your Project</Link>
                <Link href="/services" className={styles.secondaryAction}>Explore Services</Link>
              </div>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div className={styles.relatedGrid}>
              {industryPages.map((industry) => (
                <ScrollReveal key={industry.slug} direction="up">
                  <Link href={`/industries/${industry.slug}`} className={styles.relatedCard}>
                    <span>{industry.eyebrow}</span>
                    <h2>{industry.shortName}</h2>
                    <p>{industry.description}</p>
                    <strong>Explore industry <span aria-hidden="true">→</span></strong>
                  </Link>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
