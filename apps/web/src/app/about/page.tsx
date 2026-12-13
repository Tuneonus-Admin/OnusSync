import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/shared/layout/Navbar';
import Footer from '@/shared/layout/Footer';
import Team from '@/features/home/Team';
import { engineeringPrinciples } from '@/features/home/WhyTuneOnus';
import { caseStudies } from '@/features/case-studies/content/caseStudies';
import { servicePages } from '@/features/services/content/services';
import { siteConfig } from '@/shared/lib/site';
import { createPageMetadata } from '@/shared/seo/metadata';
import styles from '@/features/about/About.module.css';

// Only facts already on the site are used here. Open items: features/about/content.ts
const description =
  'About TuneOnus: a developer brand building AI products, web and mobile apps, SaaS platforms, automation and backend systems, and its own apps PaisiQ, TuneStack, OnusSync and FitOnus.';

export const metadata: Metadata = {
  ...createPageMetadata('About', description, '/about'),
  title: { absolute: 'About TuneOnus | AI, Web and Mobile Product Engineering' },
};

const live = caseStudies.filter((s) => s.status !== 'Coming soon').length;

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className={`section ${styles.page}`}>
        <div className="container">
          <header className={styles.hero}>
            <p className={styles.eyebrow}>About us</p>
            <h1 className={styles.heroTitle}>We design, build <span className="text-gradient">and ship software.</span></h1>
            <p className={styles.heroText}>{siteConfig.description}</p>
            <dl className={styles.stats}>
              <div><dt>Own products</dt><dd>{caseStudies.length}</dd></div>
              <div><dt>Live now</dt><dd>{live}</dd></div>
              <div><dt>Services</dt><dd>{servicePages.length}</dd></div>
            </dl>
          </header>

          <section className={styles.block} aria-labelledby="what-we-build">
            <div className={styles.blockHead}>
              <h2 id="what-we-build">What we build</h2>
              <p>Alongside client work, TuneOnus builds and runs its own products.</p>
            </div>
            <div className={styles.grid}>
              {caseStudies.map((study) => (
                <Link key={study.slug} href={`/case-studies/${study.slug}`} className={styles.card}>
                  <div className={styles.cardTop}>
                    <span className={styles.tag}>{study.category}</span>
                    <span className={styles.pill}>{study.status}</span>
                  </div>
                  <h3 className={styles.cardTitle}>{study.name}</h3>
                  <p className={styles.cardText}>{study.summary}</p>
                  <span className={styles.more}>Read the case study <span aria-hidden="true">→</span></span>
                </Link>
              ))}
            </div>
          </section>

          <section className={styles.block} aria-labelledby="services">
            <div className={styles.blockHead}>
              <h2 id="services">Services</h2>
              <p>The kinds of software we build for clients.</p>
            </div>
            <div className={`${styles.grid} ${styles.grid3}`}>
              {servicePages.map((s) => (
                <Link key={s.slug} href={`/services/${s.slug}`} className={styles.card}>
                  <h3 className={styles.cardTitle}>{s.shortName}</h3>
                  <p className={styles.cardText}>{s.description}</p>
                </Link>
              ))}
            </div>
          </section>

          <section className={styles.block} aria-labelledby="how-we-work">
            <div className={styles.blockHead}>
              <h2 id="how-we-work">How we work</h2>
              <p>TuneOnus combines product thinking with practical software engineering.</p>
            </div>
            <div className={styles.principles}>
              {engineeringPrinciples.map((p) => (
                <div key={p.title} className={styles.principle}>
                  <span className={styles.check} aria-hidden="true">✓</span>
                  <div><h3>{p.title}</h3><p>{p.text}</p></div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <Team />

        <div className="container">
          <div className={styles.cta}>
            <section className={styles.ctaBox} aria-labelledby="cta-project">
              <h2 id="cta-project">Have a project in mind?</h2>
              <p>Tell us what you want to build. We reply within one business day.</p>
              <Link href="/#contact-form" className={styles.solidButton}>Talk to us</Link>
            </section>
            <section className={styles.ctaBox} aria-labelledby="cta-careers">
              <h2 id="cta-careers">Want to join TuneOnus?</h2>
              <p>See open roles and apply online.</p>
              <Link href="/careers" className={styles.ghostButton}>View careers</Link>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
