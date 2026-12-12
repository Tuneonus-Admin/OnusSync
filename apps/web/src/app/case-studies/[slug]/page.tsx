import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Navbar from '@/shared/layout/Navbar';
import Footer from '@/shared/layout/Footer';
import CaseStudyDetail from '@/features/case-studies/CaseStudyDetail';
import styles from '@/features/case-studies/CaseStudies.module.css';
import { caseStudies, caseStudiesBySlug } from '@/features/case-studies/content/caseStudies';
import { JsonLd } from '@/shared/seo/JsonLd';
import { caseStudyJsonLd } from '@/shared/seo/structuredData';
import { createPageMetadata } from '@/shared/seo/metadata';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return caseStudies.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const study = caseStudiesBySlug[slug];
  if (!study) return {};
  const title = `${study.name} Case Study`;
  const meta = createPageMetadata(title, study.summary, `/case-studies/${study.slug}`);
  if (!study.image) return meta;
  const image = { url: study.image.src, width: study.image.width, height: study.image.height, alt: study.image.alt };
  return {
    ...meta,
    openGraph: { ...meta.openGraph, type: 'article', images: [image] },
    twitter: { ...meta.twitter, images: [study.image.src] },
  };
}

export default async function CaseStudyRoute({ params }: Props) {
  const { slug } = await params;
  const study = caseStudiesBySlug[slug];
  if (!study) notFound();

  return (
    <>
      <JsonLd data={caseStudyJsonLd(study)} />
      <Navbar />
      <main className={`section ${styles.page}`}>
        <div className="container">
          <CaseStudyDetail study={study} />
        </div>
      </main>
      <Footer />
    </>
  );
}
