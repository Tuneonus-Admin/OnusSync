import Image from 'next/image';
import Link from 'next/link';
import type { CaseStudy } from './content/caseStudies';
import styles from './CaseStudies.module.css';

type Props = { study: CaseStudy; featured?: boolean };

export function CaseStudyMedia({ study, priority = false }: { study: CaseStudy; priority?: boolean }) {
  if (!study.image) {
    return (
      <div className={styles.mediaFallback} aria-hidden="true">
        <span>{study.name}</span>
      </div>
    );
  }
  return (
    <Image
      src={study.image.src}
      alt={study.image.alt}
      width={study.image.width}
      height={study.image.height}
      className={styles.mediaImage}
      sizes="(min-width: 900px) 600px, 100vw"
      preload={priority}
      loading={priority ? undefined : 'lazy'}
    />
  );
}

export function StatusPill({ status }: { status: CaseStudy['status'] }) {
  const soon = status === 'Coming soon';
  return (
    <span className={`${styles.status} ${soon ? styles.statusSoon : ''}`}>
      <span aria-hidden="true" className={styles.statusDot} />
      {status}
    </span>
  );
}

export default function CaseStudyCard({ study, featured = false }: Props) {
  return (
    <article className={`${styles.card} ${featured ? styles.cardFeatured : ''}`}>
      <Link href={`/case-studies/${study.slug}`} className={styles.cardLink} aria-label={`Read the ${study.name} case study`}>
        <div className={styles.cardMedia}>
          <CaseStudyMedia study={study} />
        </div>
        <div className={styles.cardBody}>
          <div className={styles.cardMeta}>
            <StatusPill status={study.status} />
            <span>{study.industry}</span>
          </div>
          <h3 className={styles.cardTitle}>{study.name}</h3>
          <p className={styles.cardHeadline}>{study.headline}</p>
          <ul className={styles.tags} aria-label="Tech">
            {study.stack.slice(0, 3).map((item) => <li key={item}>{item}</li>)}
          </ul>
          <span className={styles.cardMore} aria-hidden="true">Read case study <span className={styles.arrow}>→</span></span>
        </div>
      </Link>
    </article>
  );
}
