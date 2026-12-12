import type { Metadata } from 'next';
import ProductCard from '@/features/products/ProductCard';
import styles from '@/features/products/Product.module.css';
import design from './page.module.css';
import Navbar from '@/shared/layout/Navbar';
import Footer from '@/shared/layout/Footer';
import { apps } from '@/features/products/content/apps';
import { absoluteUrl } from '@/shared/lib/site';

export const metadata: Metadata = {
  title: { absolute: 'Apps | TuneOnus' },
  description: 'Explore TuneOnus apps: FitOnus for AI-powered fitness, PaisiQ for personal finance, and TuneStack for offline inventory management.',
  alternates: { canonical: '/apps' },
  openGraph: {
    title: 'Apps | TuneOnus',
    description: 'Explore TuneOnus apps: FitOnus for AI-powered fitness, PaisiQ for personal finance, and TuneStack for offline inventory management.',
    url: absoluteUrl('/apps'),
  },
  twitter: {
    title: 'Apps | TuneOnus',
    description: 'Explore TuneOnus apps: FitOnus for AI-powered fitness, PaisiQ for personal finance, and TuneStack for offline inventory management.',
  },
};

export default function AppsPage() {
  return (
    <>
      <Navbar />
      <main className={`section ${styles.page}`}>
        <div className="container">
          <div className={design.intro}>
            <p className={design.eyebrow}>BUILT BY TUNEONUS</p>
            <h1>Small apps.<br /><span className="text-gradient">Everyday possibilities.</span></h1>
            <p className={styles.description}>Explore FitOnus for fitness and nutrition coaching, PaisiQ for personal finance, and TuneStack for business inventory management.</p>
          </div>
          <section className={design.collection} aria-labelledby="available-apps-title">
            <div className={design.collectionHeader}>
              <h2 id="available-apps-title">Our apps</h2>
              <span className={design.platform}>Android · Google Play</span>
            </div>
            {apps.map((app) => <ProductCard key={app.slug} app={app} showcase />)}
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
