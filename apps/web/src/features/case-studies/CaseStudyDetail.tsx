import Link from 'next/link';
import CaseStudyCard, { CaseStudyMedia, StatusPill } from './CaseStudyCard';
import { caseStudies, type CaseStudy } from './content/caseStudies';
import styles from './CaseStudies.module.css';

export default function CaseStudyDetail({ study }: { study: CaseStudy }) {
  const others = caseStudies.filter((item) => item.slug !== study.slug).slice(0, 2);
  const facts = [
    { label: 'Industry', value: study.industry },
    { label: 'Platform', value: study.platform },
    { label: 'Type', value: study.category },
    { label: 'Built by', value: 'TuneOnus' },
  ];

  return (
    <article className={styles.detail}>
      <header className={styles.detailHero}>
        <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
          <ol>
            <li><Link href="/">Home</Link></li>
            <li><Link href="/case-studies">Case studies</Link></li>
            <li aria-current="page">{study.name}</li>
          </ol>
        </nav>
        <StatusPill status={study.status} />
        <h1 className={styles.detailTitle}>{study.name}</h1>
        <p className={styles.detailHeadline}>{study.headline}</p>
        <p className={styles.lead}>{study.summary}</p>
        <div className={styles.linkRow}>
          {study.links.map((link, index) =>
            link.external ? (
              <a key={link.href} href={link.href} target="_blank" rel="noopener" className={index === 0 ? styles.solidButton : styles.ghostButton}>
                {link.label} <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <Link key={link.href} href={link.href} className={index === 0 ? styles.solidButton : styles.ghostButton}>
                {link.label}
              </Link>
            ),
          )}
        </div>
        <dl className={styles.facts}>
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <div className={styles.detailMedia}>
        <CaseStudyMedia study={study} priority />
      </div>

      <section className={styles.block} aria-labelledby="challenge-title">
        <p className={styles.blockLabel}>01 · The problem</p>
        <h2 id="challenge-title">The challenge</h2>
        <div className={styles.prose}>
          {study.challenge.map((line) => <p key={line}>{line}</p>)}
        </div>
      </section>

      <section className={styles.block} aria-labelledby="approach-title">
        <p className={styles.blockLabel}>02 · How we thought about it</p>
        <h2 id="approach-title">Our approach</h2>
        <ol className={styles.steps}>
          {study.approach.map((step, index) => (
            <li key={step.title} className={styles.step}>
              <span className={styles.stepNumber} aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.block} aria-labelledby="features-title">
        <p className={styles.blockLabel}>03 · The product</p>
        <h2 id="features-title">What we built</h2>
        <div className={styles.featureGrid}>
          {study.features.map((feature) => (
            <div key={feature.title} className={styles.feature}>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.split} aria-label="Tech and outcome">
        <div className={styles.panel}>
          <p className={styles.blockLabel}>04 · Under the hood</p>
          <h2>Tech stack</h2>
          <ul className={styles.tags}>
            {study.stack.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
        <div className={styles.panel}>
          <p className={styles.blockLabel}>05 · Where it stands</p>
          <h2>Outcome</h2>
          <ul className={styles.outcome}>
            {study.outcome.map((line) => <li key={line}>{line}</li>)}
          </ul>
        </div>
      </section>

      <section className={styles.cta} aria-labelledby="cta-title">
        <h2 id="cta-title">Building something similar?</h2>
        <p>Tell us what you want to build. We design, build and ship web, mobile and AI products.</p>
        <Link href="/#contact-form" className={styles.solidButton}>Discuss your project</Link>
      </section>

      {others.length > 0 && (
        <section className={styles.block} aria-labelledby="more-title">
          <div className={styles.listHeader}>
            <h2 id="more-title">More case studies</h2>
            <Link href="/case-studies" className={styles.textLink}>View all</Link>
          </div>
          <div className={styles.grid}>
            {others.map((item) => <CaseStudyCard key={item.slug} study={item} />)}
          </div>
        </section>
      )}
    </article>
  );
}
