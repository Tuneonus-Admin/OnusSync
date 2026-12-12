import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/shared/layout/Navbar';
import Footer from '@/shared/layout/Footer';
import GooglePlayButton from '@/features/products/GooglePlayButton';
import styles from '@/features/products/Product.module.css';
import design from '@/app/apps/paisiq/page.module.css';
import { Card } from '@/shared/ui/Card';
import { apps } from '@/features/products/content/apps';
import { absoluteUrl, siteConfig } from '@/shared/lib/site';
import { JsonLd } from '@/shared/seo/JsonLd';
import { appJsonLd } from '@/shared/seo/structuredData';

const app = apps[2]; // FitOnus is index 2
const title = 'FitOnus — AI Fitness, Workout & Nutrition App | TuneOnus';
const description =
  'Meet FitOnus, the AI-powered personal fitness companion by TuneOnus for Android. Log workouts, scan food barcodes, analyze meal photos, and get Gemini AI coaching.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: absoluteUrl(app.detailsPath) },
  openGraph: {
    title,
    description,
    url: absoluteUrl(app.detailsPath),
    siteName: siteConfig.name,
    type: 'website',
    images: [
      {
        url: app.socialImage,
        width: 1774,
        height: 887,
        alt: 'FitOnus — AI-powered fitness, workout, and nutrition companion.',
      },
    ],
  },
  twitter: { card: 'summary_large_image', title, description, images: [app.socialImage] },
};

const screenshots = [
  {
    src: '/apps/fitonus/dashboard.png',
    title: 'Daily Fitness Dashboard',
    desc: 'Track calories, hydration, workout consistency, and active recovery at a glance.',
  },
  {
    src: '/apps/fitonus/chat.png',
    title: 'Gemini AI Fitness Coach',
    desc: 'Receive personalized workout programming, technique tips, and nutrition advice.',
  },
  {
    src: '/apps/fitonus/activity.png',
    title: 'Workout & Activity Analytics',
    desc: 'Log exercises, track volume and sets, and monitor body composition trends.',
  },
];

export default function FitOnusAppPage() {
  return (
    <>
      <JsonLd data={appJsonLd(app)} />
      <Navbar />
      <main className={`section ${styles.page}`}>
        <div className="container">
          <Link href="/apps" className={styles.textLink}>
            &larr; All apps
          </Link>

          {/* Hero Section */}
          <div className={design.hero}>
            <div className={design.heroCopy}>
              <p className={design.badge}>
                <span aria-hidden="true" /> In Preparation for Android &middot; {app.category}
              </p>
              <div className={styles.identity}>
                <h1 className={design.title}>
                  {app.name}{' '}
                  <span>AI Fitness, made personal.</span>
                </h1>
              </div>
              <p className={styles.brand}>By {app.brand}</p>
              <p className={styles.description}>{app.description}</p>
              <div className={styles.actions}>
                <GooglePlayButton href={app.playStoreUrl} appName={app.name} />
                <Link href="/privacy/fitonus" className={styles.textLink}>
                  Privacy Policy
                </Link>
                <Link href="/fitonus/support" className={styles.textLink}>
                  FitOnus support
                </Link>
              </div>
            </div>

            <div className={design.heroArt}>
              <Image
                src={app.icon}
                alt="FitOnus app icon"
                width={256}
                height={256}
                priority
                className={design.heroIcon}
              />
              <p>Health &amp; Fitness</p>
              <span>A TuneOnus app for Android</span>
            </div>
          </div>

          {/* Feature Graphic Showcase */}
          <section className={design.preview} aria-labelledby="showcase-title">
            <p className={design.sectionLabel}>INSIDE THE APP</p>
            <h2 id="showcase-title">Your complete training &amp; nutrition companion.</h2>
            <p className={styles.description}>
              Explore FitOnus&rsquo;s intelligent workout planner, smart meal logging, and Gemini-powered coaching.
            </p>
            <figure className={styles.showcase}>
              <a
                href={app.showcase}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.showcaseLink}
                aria-label="View the FitOnus showcase banner at full size (opens in a new tab)"
              >
                <Image
                  src={app.showcase}
                  width={app.showcaseWidth}
                  height={app.showcaseHeight}
                  alt="FitOnus AI Fitness Companion banner showing key app capabilities."
                  sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1200px) calc(100vw - 64px), 1136px"
                  className={styles.showcaseImage}
                />
              </a>
              <figcaption className={styles.showcaseCaption}>
                FitOnus AI coaching and fitness companion banner. Select the image to view at full size.
              </figcaption>
            </figure>
          </section>

          {/* Actual In-App Screenshots */}
          <section style={{ marginTop: '4.5rem' }} aria-labelledby="screenshots-title">
            <p className={design.sectionLabel}>APPLICATION SCREENS</p>
            <h2 id="screenshots-title" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', marginBottom: '1rem' }}>
              Designed for daily athletic focus.
            </h2>
            <p className={styles.description}>
              Every screen is built for fast logging during workouts and effortless tracking throughout the day.
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: '2rem',
                marginTop: '2rem',
              }}
            >
              {screenshots.map(({ src, title: screenTitle, desc }) => (
                <Card key={screenTitle} variant="default" style={{ padding: '1.25rem', overflow: 'hidden' }}>
                  <div
                    style={{
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden',
                      backgroundColor: '#020617',
                      border: '1px solid var(--border-color)',
                    }}
                  >
                    <Image
                      src={src}
                      alt={screenTitle}
                      width={470}
                      height={836}
                      style={{ width: '100%', height: 'auto', display: 'block' }}
                      sizes="(max-width: 767px) 100vw, 350px"
                    />
                  </div>
                  <h3 style={{ fontSize: '1.15rem', marginTop: '1.25rem', marginBottom: '0.35rem' }}>{screenTitle}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>{desc}</p>
                </Card>
              ))}
            </div>
          </section>

          {/* Core Features */}
          <section className={design.features} aria-labelledby="features-title">
            <p className={design.sectionLabel}>BUILT FOR YOUR PROGRESS</p>
            <h2 id="features-title">Intelligent fitness. Real accountability.</h2>
            <div className={styles.featureGrid}>
              {app.features.map((feature, index) => (
                <Card key={feature.title} className={design.feature}>
                  <span className={design.featureNumber} aria-hidden="true">
                    0{index + 1}
                  </span>
                  <h3>{feature.title}</h3>
                  <p className={styles.description}>{feature.description}</p>
                </Card>
              ))}
            </div>
          </section>

          {/* Legal, Data Safety & Policies */}
          <section
            style={{
              marginTop: '4.5rem',
              padding: 'clamp(1.5rem, 4vw, 3rem)',
              border: '1px solid var(--border-color)',
              borderRadius: '2rem',
              background: 'var(--card-bg)',
            }}
          >
            <p className={design.sectionLabel}>DATA SAFETY &amp; TRANSPARENCY</p>
            <h2 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.25rem)', marginBottom: '0.75rem' }}>
              Your data. Your control.
            </h2>
            <p className={styles.description} style={{ marginBottom: '1.5rem' }}>
              FitOnus enforces strict privacy standards. We do not sell your personal or fitness data, and all data can
              be permanently erased at any time.
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '1rem',
              }}
            >
              <Card variant="outline" style={{ padding: '1.25rem' }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '0.35rem' }}>Privacy Policy</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                  Detailed data handling, camera and voice permissions, and AI privacy.
                </p>
                <Link href="/privacy/fitonus" className={styles.textLink}>
                  Read Policy &rarr;
                </Link>
              </Card>

              <Card variant="outline" style={{ padding: '1.25rem' }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '0.35rem' }}>Terms of Service</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                  Health disclaimer, eligibility, and service terms.
                </p>
                <Link href="/fitonus/terms" className={styles.textLink}>
                  Read Terms &rarr;
                </Link>
              </Card>

              <Card variant="outline" style={{ padding: '1.25rem' }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '0.35rem' }}>Delete Account</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                  Instant in-app self-service and email deletion procedures.
                </p>
                <Link href="/fitonus/delete-account" className={styles.textLink}>
                  Deletion Guide &rarr;
                </Link>
              </Card>

              <Card variant="outline" style={{ padding: '1.25rem' }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '0.35rem' }}>Help &amp; Support</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                  Frequently asked questions, troubleshooting, and support contact.
                </p>
                <Link href="/fitonus/support" className={styles.textLink}>
                  Get Support &rarr;
                </Link>
              </Card>
            </div>
          </section>

          {/* Install / Coming Soon Section */}
          <section className={design.install} aria-labelledby="install-title">
            <div>
              <h2 id="install-title">Get FitOnus for Android</h2>
              <p className={styles.description}>
                An AI fitness and nutrition app from TuneOnus. Currently preparing for Google Play Internal Testing.
              </p>
            </div>
            <GooglePlayButton href={app.playStoreUrl} appName={app.name} />
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}

