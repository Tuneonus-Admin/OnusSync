'use client';

import { useState } from 'react';
import CaseStudyCard from './CaseStudyCard';
import { caseStudies, caseStudyCategories, type CaseStudyCategory } from './content/caseStudies';
import styles from './CaseStudies.module.css';

type Filter = 'All' | CaseStudyCategory;
const filters: Filter[] = ['All', ...caseStudyCategories];

export default function CaseStudyList() {
  const [active, setActive] = useState<Filter>('All');
  const shown = active === 'All' ? caseStudies : caseStudies.filter((study) => study.category === active);

  return (
    <section aria-labelledby="case-study-list-title" className={styles.listSection}>
      <div className={styles.listHeader}>
        <h2 id="case-study-list-title">Products we built</h2>
        <div className={styles.filters} role="group" aria-label="Filter case studies">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              className={styles.filter}
              aria-pressed={active === filter}
              onClick={() => setActive(filter)}
            >
              {filter}
              <span className={styles.filterCount}>
                {filter === 'All' ? caseStudies.length : caseStudies.filter((s) => s.category === filter).length}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className={styles.grid} aria-live="polite">
        {shown.map((study, index) => (
          <CaseStudyCard key={study.slug} study={study} featured={active === 'All' && index === 0} />
        ))}
      </div>
    </section>
  );
}
