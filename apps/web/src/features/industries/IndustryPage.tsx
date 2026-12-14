import Link from 'next/link';
import type { IndustryPage as IndustryPageData, IndustryPoint } from './content';
import { servicesBySlug } from '@/features/services/content/services';
import { apps } from '@/features/products/content/apps';
import { caseStudiesBySlug } from '@/features/case-studies/content/caseStudies';
import Contact from '@/features/contact/Contact';
import Navbar from '@/shared/layout/Navbar';
import Footer from '@/shared/layout/Footer';
import Process from '@/features/home/Process';
import { ScrollReveal } from '@/shared/ui/ScrollReveal';
import ScrollStack from '@/shared/ui/ScrollStack';
import styles from '@/features/services/ServicePage.module.css';

export default function IndustryPage({ industry }: { industry: IndustryPageData }) {
  const app = apps.find((a) => a.slug === industry.product);
  const study = app ? caseStudiesBySlug[app.slug] : undefined;
  return (
    <>
      <Navbar />
      <main className={styles.main}>
        <section className={styles.hero}>
          <div className="container">
            <nav aria-label="Breadcrumb" className={styles.breadcrumbs}>
              <Link href="/">Home</Link><span aria-hidden="true">/</span>
              <Link href="/industries">Industries</Link><span aria-hidden="true">/</span>
              <span aria-current="page">{industry.shortName}</span>
            </nav>
            <div className={styles.heroContent}>
              <span className={styles.eyebrow}>{industry.eyebrow}</span>
              <h1>{industry.name}</h1>
              <p className={styles.lead}>{industry.hero}</p>
              <p className={styles.intro}>{industry.description}</p>
              <div className={styles.actions}>
                <a href="#contact-form" className={styles.primaryAction}>Discuss Your Project</a>
                <Link href="/industries" className={styles.secondaryAction}>All Industries</Link>
              </div>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <SectionHeading title={`${industry.shortName} Challenges`} description="What usually gets in the way of a successful app in this space." />
            <PointGrid items={industry.challenges} />
          </div>
        </section>

        <section className={`section ${styles.altSection}`}>
          <div className="container">
            <SectionHeading title="How TuneOnus Helps" description="Practical answers we design into every build." />
            <ScrollStack items={industry.solutions} />
          </div>
        </section>

        {app && (
          <section className="section">
            <div className={`container ${styles.twoColumn}`}>
              <ScrollReveal direction="right">
                <article className={`${styles.panel} ${styles.highlightPanel}`}>
                  <span className={styles.panelLabel}>Built by TuneOnus</span>
                  <h2>{app.name}</h2>
                  <p>{industry.productNote}</p>
                  <div className={styles.actions}>
                    <Link href={study ? `/case-studies/${app.slug}` : app.detailsPath} className={styles.primaryAction}>
                      {study ? 'Read the case study' : `Explore ${app.name}`}
                    </Link>
                  </div>
                </article>
              </ScrollReveal>
              <ScrollReveal direction="left">
                <ul className={styles.featureGrid}>
                  {app.features.map((f) => (
                    <li key={f.title}><span aria-hidden="true">✓</span>{f.title}</li>
                  ))}
                </ul>
              </ScrollReveal>
            </div>
          </section>
        )}

        <section className={`section ${styles.altSection}`}>
          <div className="container">
            <SectionHeading title={`AI in ${industry.shortName} Apps`} description="AI features we can plan, build and test for your product." />
            <ul className={styles.featureGrid}>
              {industry.aiUses.map((item, i) => (
                <li key={item}><span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <SectionHeading title="Technology Stack" description="Technologies TuneOnus uses for this kind of work." />
            <ul className={styles.tags} aria-label="Technologies">
              {industry.technologies.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <SectionHeading title={`${industry.shortName} Integrations`} description={industry.integrationsIntro} center />
            <div className={styles.integrationGrid}>
              {industry.integrations.map((item, i) => (
                <ScrollReveal key={item.title} direction="up" delay={i * 0.1}>
                  <article className={styles.integrationItem}>
                    <span className={styles.iconBox} aria-hidden="true">{i === 0 ? '⇄' : '⚙'}</span>
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.text}</p>
                    </div>
                  </article>
                </ScrollReveal>
              ))}
            </div>
            <p className={styles.accentLine}><span aria-hidden="true" />Connected from day one<span aria-hidden="true" /></p>
          </div>
        </section>

        <Process />

        <section className={`section ${styles.darkSection}`}>
          <div className="container">
            <SectionHeading title={`Security in ${industry.shortName} Apps`} description={industry.securityIntro} center />
            <div className={styles.securityGrid}>
              {industry.security.map((item, i) => (
                <ScrollReveal key={item.title} direction="up" delay={i * 0.1}>
                  <article className={styles.securityCard}>
                    <span className={styles.iconBox} aria-hidden="true">{['◆', '●', '■'][i % 3]}</span>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                    <span className={styles.securityTag}><i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" />Built in</span>
                  </article>
                </ScrollReveal>
              ))}
            </div>
            <ul className={styles.securityBadges} aria-label="Security practices">
              {industry.securityBadges.map((b) => <li key={b}><span aria-hidden="true">✓</span>{b}</li>)}
            </ul>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <SectionHeading title={`The Future of ${industry.shortName} Apps`} description={industry.futureIntro} center />
            <ScrollReveal direction="up">
              <div className={styles.futureCard}>
                <p className={styles.futureLead}>{industry.future.lead}</p>
                <hr />
                <p>{industry.future.close} <strong>{industry.future.highlight}</strong>.</p>
              </div>
            </ScrollReveal>
          </div>
        </section>

        <section className={`section ${styles.altSection}`}>
          <div className={`container ${styles.faqContainer}`}>
            <SectionHeading title={`${industry.shortName} FAQ`} description={`Common questions about ${industry.shortName.toLowerCase()} apps with TuneOnus.`} />
            <div className={styles.faqList}>
              {industry.faqs.map((faq) => (
                <details key={faq.question} className={styles.faqItem}>
                  <summary>{faq.question}</summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <SectionHeading title="Related Services" description="Services that usually go into a project like this." />
            <div className={styles.relatedGrid}>
              {industry.services.map((slug) => {
                const s = servicesBySlug[slug];
                if (!s) return null;
                return (
                  <Link key={slug} href={`/services/${slug}`} className={styles.relatedCard}>
                    <span>{s.eyebrow}</span>
                    <h3>{s.shortName}</h3>
                    <p>{s.description}</p>
                    <strong>Explore service <span aria-hidden="true">→</span></strong>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        <Contact source="industry-page" />
      </main>
      <Footer />
    </>
  );
}

function SectionHeading({ title, description, center = false }: { title: string; description: string; center?: boolean }) {
  return (
    <ScrollReveal direction="up">
      <div className={`${styles.sectionHeading} ${center ? styles.centerHeading : ''}`}>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
    </ScrollReveal>
  );
}

function PointGrid({ items, highlight = false }: { items: IndustryPoint[]; highlight?: boolean }) {
  return (
    <div className={styles.twoColumn}>
      {items.map((p) => (
        <article key={p.title} className={`${styles.panel} ${highlight ? styles.highlightPanel : ''}`}>
          <h3>{p.title}</h3>
          <p>{p.text}</p>
        </article>
      ))}
    </div>
  );
}
