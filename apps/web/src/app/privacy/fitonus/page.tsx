import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/shared/layout/Navbar';
import Footer from '@/shared/layout/Footer';
import { absoluteUrl, siteConfig } from '@/shared/lib/site';

const title = 'FitOnus Privacy Policy | TuneOnus';
const description =
  'Understand how FitOnus (com.tuneonus.onusfit) collects, protects, uses, and deletes your fitness, nutrition, AI Coach, and personal account data.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: absoluteUrl('/privacy/fitonus') },
  robots: { index: true, follow: true },
  openGraph: {
    title,
    description,
    url: absoluteUrl('/privacy/fitonus'),
    siteName: siteConfig.name,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
  },
};

const sectionStyle: React.CSSProperties = { marginTop: '2rem' };
const subSectionStyle: React.CSSProperties = { marginTop: '1rem' };

export default function FitOnusPrivacyPolicy() {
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
          <p className="eyebrow">Privacy Policy</p>
          <h1>FitOnus Privacy Policy</h1>
          <p style={{ marginTop: '0.5rem', color: 'var(--text-muted)' }}>
            Application: <strong>FitOnus</strong> &middot; Android Package:{' '}
            <code>com.tuneonus.onusfit</code>
          </p>
          <p style={{ marginTop: '0.25rem', color: 'var(--text-muted)' }}>
            Effective Date: 14 November 2026 &middot; Version: 1.0
          </p>

          <p style={{ marginTop: '1.5rem', color: 'var(--text-muted)' }}>
            TuneOnus (&ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;us&rdquo;) provides the FitOnus application and
            associated cloud backend services. This Privacy Policy details the types of personal data we collect, why
            we collect it, how it is processed and protected, your choices, and how you can permanently delete your
            account and all related data.
          </p>
          <p style={{ marginTop: '0.75rem' }}>
            <strong>FitOnus does not sell or rent your personal, health, or fitness data to third parties.</strong>
          </p>

          <section style={sectionStyle}>
            <h2>1. Information We Collect</h2>
            <p>
              To provide personalized fitness coaching, workout management, and nutritional analysis, FitOnus collects
              the information you provide directly through the app:
            </p>

            <div style={subSectionStyle}>
              <h3>A. Account and Authentication Data</h3>
              <p>
                When you create an account, we collect your display name and email address. Your password is
                cryptographically hashed using industry-standard password hashing before being stored; we never have
                access to your raw password. Authentication tokens are securely stored on your device using encrypted
                keychain storage (Android KeyStore / <code>expo-secure-store</code>).
              </p>
            </div>

            <div style={subSectionStyle}>
              <h3>B. Personal Profile and Physical Metrics</h3>
              <p>
                During onboarding and profile setup, you may provide your sex, date of birth (users must be at least 13
                years of age), height, current body weight, starting weight, and target weight.
              </p>
            </div>

            <div style={subSectionStyle}>
              <h3>C. Fitness Goals and Training Preferences</h3>
              <p>
                We store your primary goal (e.g., fat loss, muscle gain, maintenance, strength building, or running),
                experience level (beginner, intermediate, advanced), preferred training location (gym, home, outdoor, or
                mixed), workout days per week, session duration preferences, and available equipment.
              </p>
            </div>

            <div style={subSectionStyle}>
              <h3>D. Nutrition, Dietary Preferences, and Allergies</h3>
              <p>
                We store dietary preferences (e.g., standard, vegetarian, eggetarian, vegan, pescatarian), food
                allergies, preferred cuisines, and daily calorie and macronutrient targets (protein, carbohydrates,
                fats).
              </p>
            </div>

            <div style={subSectionStyle}>
              <h3>E. Activity, Workout Logs, and Custom Exercises</h3>
              <p>
                FitOnus records your completed workouts, exercise selections, sets, reps, weight lifted, rest intervals,
                and custom workout templates that you create.
              </p>
              <p style={{ marginTop: '0.5rem', color: 'var(--text-muted)', fontSize: '0.925rem' }}>
                <em>Note on Wearables &amp; Health Connect:</em> External smartwatch and wearable sensor integrations
                (Apple Watch, WearOS, and Health Connect) are disabled in the current release. FitOnus does not access
                or collect external sensor data from wearables at this time.
              </p>
            </div>

            <div style={subSectionStyle}>
              <h3>F. Nutrition Logs and Hydration</h3>
              <p>
                When you log meals (breakfast, lunch, dinner, snacks), we record food names, portion sizes, calorie and
                macronutrient values, timestamps, and daily water consumption records. You may also save custom food
                items and favorite items for quick access.
              </p>
            </div>

            <div style={subSectionStyle}>
              <h3>G. Body Measurements and Weight Progress</h3>
              <p>
                You can record periodic body weight logs and circumference measurements (waist, chest, hips, arms, neck,
                body fat percentage, and muscle mass). Weight logs sync with your profile to track your progress over
                time.
              </p>
            </div>
          </section>

          <section style={sectionStyle}>
            <h2>2. Camera, Photos, and Barcode Scanning</h2>
            <p>
              FitOnus requests camera access solely when you activate specific features. You can grant or revoke camera
              permissions at any time in your Android device settings.
            </p>
            <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li>
                <strong>Barcode Scanning:</strong> When scanning food packages, camera frames are processed locally in
                memory on your device using <code>expo-camera</code> to read standard barcode numbers (such as
                EAN-13, UPC-A, and QR codes). Only the parsed barcode digits are transmitted to our backend to look up
                nutritional facts. Camera images from barcode scanning are not saved, uploaded, or shared.
              </li>
              <li>
                <strong>Meal Photo Nutritional Analysis:</strong> If you take a meal photo or select an image from your
                gallery, the photo is transmitted securely via HTTPS/TLS to our backend to estimate ingredients,
                calories, and macros using Google Gemini AI.
              </li>
              <li>
                <strong>Progress Photos:</strong> If you choose to upload body progress photos, they remain private to
                your account. You can disable photo retention at any time in Settings &gt; Privacy.
              </li>
            </ul>
          </section>

          <section style={sectionStyle}>
            <h2>3. Microphone and Voice Audio</h2>
            <p>
              With your explicit permission, FitOnus uses your device microphone via <code>expo-audio</code> for:
            </p>
            <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li>
                <strong>Voice Meal Logging:</strong> Dictating what you ate (e.g., in English, Tamil, or Tanglish) for
                automatic meal parsing.
              </li>
              <li>
                <strong>Voice AI Coach Interaction:</strong> Asking questions directly to your AI Coach.
              </li>
            </ul>
            <p style={{ marginTop: '0.5rem' }}>
              Audio clips are encrypted in transit and sent to our backend, where Google Gemini multimodal speech
              transcription converts your speech to text. FitOnus does not retain permanent audio recordings after
              transcription is completed, and voice data is never used for advertising, voice profiling, or biometric
              identification.
            </p>
          </section>

          <section style={sectionStyle}>
            <h2>4. AI Coach and AI Memories</h2>
            <p>
              FitOnus includes an AI fitness and nutrition coach powered by Google Gemini models (
              <code>gemini-3.5-flash-lite</code> and <code>gemini-3.1-flash-lite</code>).
            </p>
            <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li>
                <strong>Conversation History:</strong> Chat messages between you and the AI Coach are stored securely in
                your account so you can continue conversations across sessions.
              </li>
              <li>
                <strong>User-Controlled AI Memories:</strong> To provide personalized recommendations (such as
                remembering that you have a knee injury or avoid dairy), the AI Coach can record specific memory facts
                under distinct categories (goals, injuries, food, workout, medical, supplements, progress).
              </li>
              <li>
                <strong>Granular User Control:</strong> You have complete visibility and control over your AI memories.
                In app Settings, you can review, edit, approve, or delete any memory, or completely turn off the AI
                memory feature (<code>ai_memory_enabled</code>) at any time.
              </li>
            </ul>
          </section>

          <section style={sectionStyle}>
            <h2>5. Notifications and Device Tokens</h2>
            <p>
              With notification permission (Android 13+ <code>POST_NOTIFICATIONS</code>), FitOnus delivers:
            </p>
            <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li>
                <strong>Local Scheduled Notifications:</strong> Daily workout reminders and hydration alerts scheduled
                on your device.
              </li>
              <li>
                <strong>Cloud Push Notifications:</strong> Account security alerts, coach insights, and goal milestones
                delivered via Google Firebase Cloud Messaging (FCM).
              </li>
            </ul>
            <p style={{ marginTop: '0.5rem' }}>
              To deliver push notifications, FitOnus registers your device&rsquo;s Firebase Cloud Messaging token with
              our backend. You can customize notification categories, set quiet hours in app settings, or disable
              notifications completely in your device system settings without affecting core tracking features.
            </p>
          </section>

          <section style={sectionStyle}>
            <h2>6. Third-Party Service Providers</h2>
            <p>
              We do not sell, rent, or trade your personal information. We partner only with trusted infrastructure
              service providers that process data strictly on our behalf under confidentiality and data protection
              agreements:
            </p>
            <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li>
                <strong>Google Cloud / Google AI Studio (Gemini API):</strong> Provides language modeling, multimodal
                meal photo analysis, and audio speech transcription. Requests are transmitted securely over TLS.
              </li>
              <li>
                <strong>Google Firebase Cloud Messaging (FCM):</strong> Dispatches push notifications to your Android
                device.
              </li>
              <li>
                <strong>Resend:</strong> Dispatches transactional emails (e.g., password reset verification tokens).
              </li>
              <li>
                <strong>PostgreSQL &amp; Cloud Infrastructure (Render):</strong> Hosts our secure application backend,
                database storage, and server environment.
              </li>
            </ul>
            <p style={{ marginTop: '0.5rem' }}>
              FitOnus does not integrate third-party ad networks, advertising trackers, or data broker SDKs.
            </p>
          </section>

          <section style={sectionStyle}>
            <h2>7. Security and Encryption</h2>
            <p>
              We maintain strict technical and organizational measures to safeguard your personal information:
            </p>
            <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li>
                <strong>Encryption in Transit:</strong> All communications between the mobile application and our servers
                use HTTPS with TLS 1.2+ encryption.
              </li>
              <li>
                <strong>Authentication &amp; Secrets:</strong> Passwords are cryptographically hashed; server-side API
                keys and secrets are encrypted with AES-256-GCM.
              </li>
              <li>
                <strong>Device Security:</strong> Mobile authentication session tokens are stored in hardware-backed
                secure storage on your device.
              </li>
            </ul>
          </section>

          <section style={sectionStyle}>
            <h2>8. Data Retention and Complete Account Deletion</h2>
            <p>
              Your personal data is retained only for as long as your account remains active. You maintain full ownership
              and control of your data, including the right to permanently delete it:
            </p>
            <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li>
                <strong>Instant In-App Deletion:</strong> You can delete your account at any time directly in the app by
                opening <strong>Settings &gt; Account &gt; Delete account</strong> and entering your current password.
              </li>
              <li>
                <strong>Permanent Cascade Wipe:</strong> Upon confirmation, our backend executes an immediate database
                cascading delete (<code>ON DELETE CASCADE</code>) across all 25+ relational tables. Your account
                record, profile metrics, workout logs, nutrition history, measurements, AI conversations, AI memories,
                and push notification tokens are permanently and irreversibly erased.
              </li>
              <li>
                <strong>Web Deletion Request:</strong> If you no longer have access to the app, you can request account
                deletion online by following our{' '}
                <Link href="/fitonus/delete-account" style={{ color: 'var(--accent-color)' }}>
                  Account Deletion Instructions
                </Link>{' '}
                or by emailing{' '}
                <a href={`mailto:${siteConfig.email}`} style={{ color: 'var(--accent-color)' }}>
                  {siteConfig.email}
                </a>{' '}
                from your registered email address.
              </li>
            </ul>
          </section>

          <section style={sectionStyle}>
            <h2>9. Children&rsquo;s Privacy</h2>
            <p>
              FitOnus is not directed to or intended for children under 13 years of age. Our registration and profile
              system enforces a strict minimum age constraint (users must be at least 13 years old). We do not
              knowingly collect or solicit personal data from children under 13. If you believe a child under 13 has
              created an account, please contact us at{' '}
              <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>, and we will promptly delete the account
              and associated records.
            </p>
          </section>

          <section style={sectionStyle}>
            <h2>10. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time to reflect application improvements, new features, or
              evolving legal requirements. When updates occur, the &ldquo;Effective Date&rdquo; at the top of this page
              will be updated. We encourage you to review this policy periodically.
            </p>
          </section>

          <section style={sectionStyle}>
            <h2>11. Contact Us</h2>
            <p>
              If you have any questions, concerns, or requests regarding this Privacy Policy or your personal data,
              please contact TuneOnus at:
            </p>
            <p style={{ marginTop: '0.5rem' }}>
              <strong>TuneOnus Support</strong>
              <br />
              Email:{' '}
              <a href={`mailto:${siteConfig.email}`} style={{ wordBreak: 'break-all' }}>
                {siteConfig.email}
              </a>
              <br />
              Website:{' '}
              <a href={siteConfig.url} target="_blank" rel="noopener noreferrer">
                {siteConfig.url}
              </a>
              <br />
              Support Page:{' '}
              <Link href="/fitonus/support" style={{ color: 'var(--accent-color)' }}>
                FitOnus Help &amp; Support
              </Link>
            </p>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}
