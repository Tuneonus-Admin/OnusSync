import type { Metadata } from 'next';
import Navbar from '@/shared/layout/Navbar';
import Footer from '@/shared/layout/Footer';
import CaseStudyList from '@/features/case-studies/CaseStudyList';
import styles from '@/features/case-studies/CaseStudies.module.css';
import { caseStudies } from '@/features/case-studies/content/caseStudies';
import { JsonLd } from '@/shared/seo/JsonLd';
import { caseStudyListJsonLd } from '@/shared/seo/structuredData';
import { createPageMetadata } from '@/shared/seo/metadata';

const description =
  'Case studies of products TuneOnus designed and built: OnusSync AI automation, PaisiQ expense tracker, TuneStack inventory app and FitOnus AI fitness app.';

export const metadata: Metadata = {
  ...createPageMetadata('Case Studies', description, '/case-studies'),
  title: { absolute: 'Case Studies | TuneOnus' },
};

const live = caseStudies.filter((study) => study.status !== 'Coming soon').length;

export default function CaseStudiesPage() {
  return (
    <>
      <JsonLd data={caseStudyListJsonLd(caseStudies)} />
      <Navbar />
      <main className={`section ${styles.page}`}>
        <div className="container">
          <header className={styles.hero}>
            <p className={styles.eyebrow}>CASE STUDIES</p>
            <h1>Products we design, build <span className="text-gradient">and ship.</span></h1>
            <p className={styles.heroText}>
              A look at the products TuneOnus built end to end: the problem each one solves, how we approached it, and what we shipped.
            </p>
            <dl className={styles.heroStats}>
              <div><dt>Products</dt><dd>{caseStudies.length}</dd></div>
              <div><dt>Live now</dt><dd>{live}</dd></div>
              <div><dt>Platforms</dt><dd>Android · Web</dd></div>
            </dl>
          </header>
          <CaseStudyList />
        </div>
      </main>
      <Footer />
    </>
  );
}
