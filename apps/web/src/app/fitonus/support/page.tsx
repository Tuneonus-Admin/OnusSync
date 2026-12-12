import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/shared/layout/Navbar';
import Footer from '@/shared/layout/Footer';
import { Card } from '@/shared/ui/Card';
import { absoluteUrl, siteConfig } from '@/shared/lib/site';

const title = 'FitOnus Support & Help Center | TuneOnus';
const description =
  'Get help with FitOnus (com.tuneonus.onusfit). Find FAQs, troubleshooting for AI Coach, barcode scanning, workout logging, and contact TuneOnus support.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: absoluteUrl('/fitonus/support') },
  robots: { index: true, follow: true },
  openGraph: {
    title,
    description,
    url: absoluteUrl('/fitonus/support'),
    siteName: siteConfig.name,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
  },
};

const faqs = [
  {
    category: 'Account & Login',
    items: [
      {
        q: 'How do I reset my password?',
        a: 'On the FitOnus login screen, tap "Forgot password?". Enter your registered email address and we will send you a secure password reset link or verification code. Follow the link to choose a new password.',
      },
      {
        q: 'Can I change my personal profile details (height, weight, goals)?',
        a: 'Yes. In the FitOnus app, tap the Profile tab to view and update your current weight, target weight, fitness goals, workout preferences, dietary restrictions, and allergies at any time.',
      },
    ],
  },
  {
    category: 'AI Coach & Voice Features',
    items: [
      {
        q: 'How does the AI Coach work?',
        a: 'The FitOnus AI Coach is powered by Google Gemini AI models. It analyzes your fitness goals, workout logs, and dietary preferences to answer questions, suggest workout routines, and provide contextual encouragement.',
      },
      {
        q: 'What languages does Voice Entry support?',
        a: 'FitOnus speech-to-text supports English, Tamil (தமிழ் script), and Tanglish (Tamil spoken phonetically in English script, e.g. "inniku leg workout mudichiten"). You can speak naturally to log meals or ask your coach questions.',
      },
      {
        q: 'How do I manage or erase AI memories?',
        a: 'Go to Settings > AI Memory. You can review all remembered preferences, edit them, or turn off AI memory completely by toggling the AI Memory switch.',
      },
    ],
  },
  {
    category: 'Nutrition & Barcode Scanning',
    items: [
      {
        q: 'Why does the barcode scanner ask for camera permission?',
        a: 'FitOnus needs camera permission to scan food barcodes (such as EAN-13 and UPC-A). Camera frames are processed entirely on your device in real time; we do not store, upload, or record video or images during barcode scanning.',
      },
      {
        q: 'What if a barcode is not recognized?',
        a: 'If a barcode is not in our database, you can enter the barcode number manually or use the search bar to find the food item by name or brand.',
      },
      {
        q: 'How does meal photo analysis work?',
        a: 'When you take a meal photo, our backend uses Google Gemini multimodal vision AI to detect foods and estimate calories and macros. You can review and adjust portion sizes before saving the meal to your log.',
      },
    ],
  },
  {
    category: 'Notifications & Reminders',
    items: [
      {
        q: 'Why am I not receiving workout or hydration reminders?',
        a: 'Ensure you have granted notification permission in your Android device settings (Settings > Apps > FitOnus > Notifications). Also verify that FitOnus is exempted from aggressive battery-saver modes that may delay background alerts.',
      },
      {
        q: 'Can I customize reminder times or set quiet hours?',
        a: 'Yes. Open Settings > Notifications in the app to configure daily reminder times for workouts and water intake, or toggle off specific notification channels.',
      },
    ],
  },
  {
    category: 'Privacy & Data Rights',
    items: [
      {
        q: 'How do I permanently delete my account and data?',
        a: 'You can delete your account immediately inside the app by going to Settings > Account > Delete account and entering your password. Alternatively, you can email support@tuneonus.com from your registered email address.',
      },
      {
        q: 'Does FitOnus sell my personal data or show advertisements?',
        a: 'No. FitOnus does not sell your personal data and does not contain third-party advertising trackers or ad networks.',
      },
    ],
  },
];

export default function FitOnusSupportPage() {
  return (
    <>
      <Navbar />
      <main className="container section" style={{ paddingTop: '120px', minHeight: '80vh' }}>
        <div style={{ maxWidth: '840px', margin: '0 auto', padding: '0 1.25rem' }}>
          <p className="eyebrow">Help &amp; Support</p>
          <h1>FitOnus Help Center</h1>
          <p style={{ marginTop: '0.75rem', color: 'var(--text-muted)', fontSize: '1.1rem', lineHeight: 1.7 }}>
            Find answers to frequently asked questions, learn how to troubleshoot app features, or contact the
            TuneOnus development team directly.
          </p>

          {/* Contact Box */}
          <Card
            variant="default"
            style={{
              marginTop: '2rem',
              padding: '1.75rem 2rem',
              background: 'var(--gradient-soft)',
              borderColor: 'var(--border-color)',
            }}
          >
            <h2 style={{ fontSize: '1.4rem', color: 'var(--text-color)', marginBottom: '0.5rem' }}>
              Direct Support Contact
            </h2>
            <p style={{ color: 'var(--text-muted)', lineHeight: 1.7 }}>
              Need assistance with your FitOnus account, bug reports, or feature requests? Contact our team directly via
              email. We typically respond within 24 to 48 business hours.
            </p>
            <div
              style={{
                marginTop: '1.25rem',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '1rem',
              }}
            >
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Support Email
                </span>
                <p style={{ fontWeight: 600, marginTop: '0.2rem' }}>
                  <a
                    href={`mailto:${siteConfig.email}?subject=FitOnus%20Support%20Request`}
                    style={{ color: 'var(--accent-color)' }}
                  >
                    {siteConfig.email}
                  </a>
                </p>
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Application
                </span>
                <p style={{ fontWeight: 600, marginTop: '0.2rem' }}>FitOnus (com.tuneonus.onusfit)</p>
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Developer
                </span>
                <p style={{ fontWeight: 600, marginTop: '0.2rem' }}>TuneOnus</p>
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Platform
                </span>
                <p style={{ fontWeight: 600, marginTop: '0.2rem' }}>Android (Google Play)</p>
              </div>
            </div>
          </Card>

          {/* FAQ Sections */}
          <section style={{ marginTop: '3.5rem' }}>
            <h2 style={{ fontSize: '1.75rem', marginBottom: '1.5rem' }}>Frequently Asked Questions</h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
              {faqs.map(({ category, items }) => (
                <div key={category}>
                  <h3
                    style={{
                      fontSize: '1.2rem',
                      color: 'var(--accent-color)',
                      marginBottom: '1rem',
                      borderBottom: '1px solid var(--border-color)',
                      paddingBottom: '0.4rem',
                    }}
                  >
                    {category}
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {items.map(({ q, a }) => (
                      <Card key={q} variant="default" style={{ padding: '1.25rem 1.5rem' }}>
                        <h4 style={{ fontSize: '1.05rem', color: 'var(--text-color)', marginBottom: '0.5rem' }}>
                          {q}
                        </h4>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.7 }}>
                          {a}
                        </p>
                      </Card>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Quick Links Section */}
          <section
            style={{
              marginTop: '3.5rem',
              paddingTop: '2rem',
              borderTop: '1px solid var(--border-color)',
              marginBottom: '2rem',
            }}
          >
            <h2>Legal &amp; Policy Links</h2>
            <div
              style={{
                marginTop: '1rem',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '1rem',
              }}
            >
              <Card variant="default" style={{ padding: '1.25rem' }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '0.4rem' }}>Privacy Policy</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                  Read our full privacy policy and how your data is protected.
                </p>
                <Link href="/privacy/fitonus" style={{ color: 'var(--accent-color)', fontWeight: 600 }}>
                  View Privacy Policy &rarr;
                </Link>
              </Card>

              <Card variant="default" style={{ padding: '1.25rem' }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '0.4rem' }}>Terms of Service</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                  Review the health disclaimer, acceptable use, and terms.
                </p>
                <Link href="/fitonus/terms" style={{ color: 'var(--accent-color)', fontWeight: 600 }}>
                  View Terms &rarr;
                </Link>
              </Card>

              <Card variant="default" style={{ padding: '1.25rem' }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '0.4rem' }}>Account Deletion</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                  Step-by-step instructions for permanent account deletion.
                </p>
                <Link href="/fitonus/delete-account" style={{ color: 'var(--accent-color)', fontWeight: 600 }}>
                  Delete Account Guide &rarr;
                </Link>
              </Card>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}

