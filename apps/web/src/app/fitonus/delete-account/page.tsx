import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/shared/layout/Navbar';
import Footer from '@/shared/layout/Footer';
import { Card } from '@/shared/ui/Card';
import { absoluteUrl, siteConfig } from '@/shared/lib/site';

const title = 'FitOnus Account Deletion Instructions | TuneOnus';
const description =
  'Step-by-step instructions for permanently deleting your FitOnus (com.tuneonus.onusfit) account, workout logs, nutrition history, and personal data.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: absoluteUrl('/fitonus/delete-account') },
  robots: { index: true, follow: true },
  openGraph: {
    title,
    description,
    url: absoluteUrl('/fitonus/delete-account'),
    siteName: siteConfig.name,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
  },
};

const steps = [
  {
    step: '01',
    title: 'Open the FitOnus app',
    description: 'Launch FitOnus on your Android device and ensure you are signed in to your account.',
  },
  {
    step: '02',
    title: 'Navigate to Settings',
    description: 'Tap the Settings icon (gear symbol) located on the bottom navigation bar.',
  },
  {
    step: '03',
    title: 'Select Account',
    description: 'Under your profile section at the top of Settings, tap on Account.',
  },
  {
    step: '04',
    title: 'Tap "Delete account"',
    description: 'Scroll to the bottom of the Account screen and tap the red Delete account button.',
  },
  {
    step: '05',
    title: 'Confirm with your password',
    description:
      'A confirmation dialog will appear explaining that deletion is permanent. Enter your current password to verify ownership.',
  },
  {
    step: '06',
    title: 'Immediate Permanent Deletion',
    description:
      'Tap Delete account. Your account and all associated fitness, nutrition, and personal data are immediately and permanently erased from our database.',
  },
];

export default function FitOnusDeleteAccountPage() {
  return (
    <>
      <Navbar />
      <main className="container section" style={{ paddingTop: '120px', minHeight: '80vh' }}>
        <article
          style={{
            maxWidth: '760px',
            margin: '0 auto',
            padding: '0 1.25rem',
            boxSizing: 'border-box',
            overflowWrap: 'break-word',
            wordWrap: 'break-word',
            lineHeight: 1.8,
          }}
        >
          <p className="eyebrow">Account Deletion &amp; Data Erasure</p>
          <h1>FitOnus Account Deletion Instructions</h1>
          <p style={{ marginTop: '0.5rem', color: 'var(--text-muted)' }}>
            Application: <strong>FitOnus</strong> &middot; Android Package:{' '}
            <code>com.tuneonus.onusfit</code> &middot; Developer: <strong>TuneOnus</strong>
          </p>

          <p style={{ marginTop: '1.5rem' }}>
            At TuneOnus, we respect your right to privacy and complete control over your personal data. You have the
            right to permanently delete your FitOnus account and all associated personal information at any time.
          </p>

          {/* In-App Steps Section */}
          <section style={{ marginTop: '2.5rem' }}>
            <h2>Method 1: Direct In-App Deletion (Immediate &amp; Self-Service)</h2>
            <p style={{ marginTop: '0.5rem', color: 'var(--text-muted)' }}>
              Follow these simple steps inside the FitOnus Android application:
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.25rem' }}>
              {steps.map(({ step, title, description }) => (
                <Card
                  key={step}
                  variant="default"
                  style={{
                    padding: '1.25rem 1.5rem',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '1.25rem',
                  }}
                >
                  <span
                    style={{
                      fontSize: '1.25rem',
                      fontWeight: 800,
                      color: 'var(--accent-color)',
                      flexShrink: 0,
                      lineHeight: 1.2,
                    }}
                  >
                    {step}
                  </span>
                  <div>
                    <h3 style={{ fontSize: '1.1rem', margin: 0, color: 'var(--text-color)' }}>{title}</h3>
                    <p style={{ marginTop: '0.35rem', color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                      {description}
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          </section>

          {/* Web / Email Deletion Request */}
          <section style={{ marginTop: '2.5rem' }}>
            <h2>Method 2: Web &amp; Email Deletion Request (If App Is Uninstalled)</h2>
            <p style={{ marginTop: '0.5rem' }}>
              If you have already uninstalled the FitOnus app or cannot access your Android device, you can submit an
              account deletion request directly to our support team:
            </p>
            <div
              style={{
                marginTop: '1rem',
                padding: '1.25rem',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--card-bg)',
              }}
            >
              <p>
                <strong>Email Address:</strong>{' '}
                <a href={`mailto:${siteConfig.email}`} style={{ color: 'var(--accent-color)' }}>
                  {siteConfig.email}
                </a>
              </p>
              <p style={{ marginTop: '0.5rem' }}>
                <strong>Subject Line:</strong> <code>FitOnus Account Deletion Request</code>
              </p>
              <p style={{ marginTop: '0.5rem' }}>
                <strong>Instructions:</strong> Please send the request from the email address registered with your
                FitOnus account. Include your display name. Once verified, our team will permanently delete your account
                and all data within 30 days (typically within 48 hours) and send a confirmation email.
              </p>
            </div>
          </section>

          {/* What Data Is Deleted */}
          <section style={{ marginTop: '2.5rem' }}>
            <h2>What Data Is Permanently Deleted?</h2>
            <p style={{ marginTop: '0.5rem' }}>
              When your account is deleted, our backend executes an automated, irreversible cascading hard-delete across
              all relational database tables. The following data is immediately and permanently erased:
            </p>
            <ul
              style={{
                paddingLeft: '1.5rem',
                marginTop: '0.75rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
              }}
            >
              <li>
                <strong>Identity &amp; Profile:</strong> Your display name, email address, password hash, date of birth,
                sex, height, baseline weights, and avatar.
              </li>
              <li>
                <strong>Workout &amp; Training Records:</strong> All logged workouts, exercise histories, sets, reps,
                weights lifted, and custom workout templates.
              </li>
              <li>
                <strong>Nutrition &amp; Water Logs:</strong> All meal logs, custom food items, food favorites,
                macronutrient logs, and hydration tracking records.
              </li>
              <li>
                <strong>Body Measurements &amp; Progress:</strong> Body weight progression history, circumference
                measurements, body fat estimates, and progress notes.
              </li>
              <li>
                <strong>AI Coach Data &amp; Memories:</strong> All conversation histories, chat messages, and saved AI
                memories (injuries, food preferences, goals).
              </li>
              <li>
                <strong>Notification Devices &amp; Preferences:</strong> All registered Firebase Cloud Messaging (FCM)
                push device tokens and notification preferences.
              </li>
              <li>
                <strong>Active Sessions:</strong> All authentication tokens and active session leases are permanently
                revoked and deleted.
              </li>
            </ul>
          </section>

          {/* Data Retention Exceptions */}
          <section style={{ marginTop: '2.5rem' }}>
            <h2>Data Retention and Exceptions</h2>
            <p style={{ marginTop: '0.5rem' }}>
              FitOnus does <strong>NOT</strong> retain personal data after account deletion.
            </p>
            <ul
              style={{
                paddingLeft: '1.5rem',
                marginTop: '0.5rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
              }}
            >
              <li>
                <strong>System Telemetry:</strong> Anonymized, non-personally identifiable system usage counts (such as
                aggregate AI token usage without user identifiers) may be retained for cloud cost accounting and system
                health monitoring.
              </li>
              <li>
                <strong>On-Device Backups:</strong> If you created independent local device backups through your
                operating system (such as Google Drive device backups), please clear app storage or uninstall the app to
                remove device-level cached files.
              </li>
            </ul>
          </section>

          {/* Related Links */}
          <section style={{ marginTop: '2.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
            <h2>Related Information</h2>
            <p style={{ marginTop: '0.5rem' }}>
              For additional details on our data handling practices, please refer to:
            </p>
            <ul
              style={{
                paddingLeft: '1.5rem',
                marginTop: '0.5rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
              }}
            >
              <li>
                <Link href="/privacy/fitonus" style={{ color: 'var(--accent-color)' }}>
                  FitOnus Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/fitonus/terms" style={{ color: 'var(--accent-color)' }}>
                  FitOnus Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/fitonus/support" style={{ color: 'var(--accent-color)' }}>
                  FitOnus Support &amp; Help Center
                </Link>
              </li>
            </ul>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}

