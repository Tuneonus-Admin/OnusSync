import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/shared/layout/Navbar';
import Footer from '@/shared/layout/Footer';
import { absoluteUrl, siteConfig } from '@/shared/lib/site';

const title = 'FitOnus Terms of Service | TuneOnus';
const description =
  'Review the terms and conditions that apply to your use of the FitOnus application (com.tuneonus.onusfit), including our health disclaimer and acceptable use.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: absoluteUrl('/fitonus/terms') },
  robots: { index: true, follow: true },
  openGraph: {
    title,
    description,
    url: absoluteUrl('/fitonus/terms'),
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

export default function FitOnusTermsOfService() {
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
          <p className="eyebrow">Terms of Service</p>
          <h1>FitOnus Terms of Service</h1>
          <p style={{ marginTop: '0.5rem', color: 'var(--text-muted)' }}>
            Application: <strong>FitOnus</strong> &middot; Android Package:{' '}
            <code>com.tuneonus.onusfit</code>
          </p>
          <p style={{ marginTop: '0.25rem', color: 'var(--text-muted)' }}>
            Effective Date: 14 November 2026 &middot; Version: 1.0
          </p>

          <p style={{ marginTop: '1.5rem', color: 'var(--text-muted)' }}>
            Welcome to FitOnus. These Terms of Service (&ldquo;Terms&rdquo;) govern your access to and use of the
            FitOnus mobile application and related services provided by TuneOnus (&ldquo;we,&rdquo; &ldquo;our,&rdquo;
            or &ldquo;us&rdquo;). By creating an account or using FitOnus, you acknowledge that you have read,
            understood, and agree to be bound by these Terms.
          </p>

          <section style={sectionStyle}>
            <h2>1. Eligibility and Account Registration</h2>
            <p>
              You must be at least 13 years of age to use FitOnus. By registering, you confirm that you meet this age
              requirement and that the information you provide is accurate and complete. You are responsible for
              maintaining the confidentiality of your login credentials and for all activities that occur under your
              account.
            </p>
          </section>

          <section style={sectionStyle}>
            <div
              style={{
                padding: '1.25rem',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'rgba(239, 68, 68, 0.05)',
              }}
            >
              <h2 style={{ color: '#ef4444', marginTop: 0 }}>2. Important Health and Medical Disclaimer</h2>
              <p style={{ marginTop: '0.5rem' }}>
                <strong>
                  FitOnus is an informational fitness and nutrition tracking tool and AI coaching companion. It is NOT
                  a medical device, and it does NOT provide medical advice, diagnosis, treatment, or clinical healthcare
                  services.
                </strong>
              </p>
              <ul style={{ paddingLeft: '1.5rem', marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <li>
                  <strong>Consult a Physician:</strong> Always consult a qualified medical professional or physician
                  before beginning any diet, nutrition plan, weight loss regimen, workout program, or intense physical
                  exercise, particularly if you have pre-existing conditions, injuries, pregnancy, or cardiovascular
                  concerns.
                </li>
                <li>
                  <strong>Listen to Your Body:</strong> If you feel faint, dizzy, short of breath, or experience pain or
                  physical discomfort while exercising, stop immediately and seek prompt medical attention.
                </li>
                <li>
                  <strong>AI Generated Guidance:</strong> AI Coach recommendations, estimated calories, macronutrient
                  targets, and workout plans are generated programmatically for general wellness purposes only and
                  should never replace professional medical, dietary, or clinical advice.
                </li>
              </ul>
            </div>
          </section>

          <section style={sectionStyle}>
            <h2>3. Account Security and Password Protection</h2>
            <p>
              You are responsible for safeguarding the password you use to access FitOnus. You agree not to disclose
              your password to any third party and to notify us immediately at{' '}
              <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a> if you become aware of any unauthorized use
              of your account or security breach.
            </p>
          </section>

          <section style={sectionStyle}>
            <h2>4. User Data and Ownership</h2>
            <p>
              You retain ownership of the personal data, workout logs, nutrition records, and photos that you submit to
              FitOnus (&ldquo;User Content&rdquo;). By submitting User Content, you grant TuneOnus a non-exclusive,
              royalty-free, worldwide license to store, process, and transmit this content solely to provide, operate,
              and maintain the FitOnus service for you.
            </p>
            <p style={{ marginTop: '0.5rem' }}>
              We do not sell your personal data or use your private fitness logs for advertising purposes.
            </p>
          </section>

          <section style={sectionStyle}>
            <h2>5. Acceptable Use Policy</h2>
            <p>When using FitOnus, you agree not to:</p>
            <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li>Attempt to decompile, reverse engineer, or disassemble any part of the mobile application or backend API.</li>
              <li>Circumvent, disable, or tamper with security controls, rate limiters, or AI quota systems.</li>
              <li>Use automated scrapers, bots, or scripts to access or extract data from the service.</li>
              <li>Upload malicious code, viruses, or harmful content.</li>
              <li>Use the application for any unlawful, harassing, or fraudulent purpose.</li>
            </ul>
          </section>

          <section style={sectionStyle}>
            <h2>6. AI Features and Output Disclaimers</h2>
            <p>
              FitOnus integrates Google Gemini artificial intelligence to provide fitness assistance, meal photo
              analysis, and voice transcription. While we strive for accuracy:
            </p>
            <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li>
                AI responses are generated automatically based on input prompts and should be treated as informational
                suggestions, not verified factual or medical guarantees.
              </li>
              <li>
                Food photo analysis and barcode queries provide estimated nutritional values. Exact nutritional values
                may vary depending on ingredients, brand changes, and portion sizing.
              </li>
              <li>
                We do not guarantee that AI features will be uninterrupted, error-free, or available at all times.
              </li>
            </ul>
          </section>

          <section style={sectionStyle}>
            <h2>7. Intellectual Property</h2>
            <p>
              The FitOnus software, trademarks, logos, user interface designs, illustrations, icons, backend
              architecture, and documentation are the exclusive intellectual property of TuneOnus and are protected by
              applicable copyright and trademark laws. You are granted a limited, personal, non-transferable license to
              use the app on your personal Android device in accordance with these Terms.
            </p>
          </section>

          <section style={sectionStyle}>
            <h2>8. Account Termination and Permanent Deletion</h2>
            <p>
              You may terminate these Terms and close your account at any time. FitOnus provides an immediate,
              self-service account deletion option in the application:
            </p>
            <p style={{ marginTop: '0.5rem' }}>
              Go to <strong>Settings &gt; Account &gt; Delete account</strong>, review the warning, and confirm your
              password. Upon confirmation, your account and all associated fitness logs, profile records, and AI
              conversations are immediately and permanently erased via cascading database deletion.
            </p>
            <p style={{ marginTop: '0.5rem' }}>
              TuneOnus reserves the right to suspend or terminate accounts that violate these Terms or engage in abusive,
              fraudulent, or unlawful activity.
            </p>
          </section>

          <section style={sectionStyle}>
            <h2>9. Disclaimer of Warranties</h2>
            <p>
              FITONUS IS PROVIDED ON AN &ldquo;AS IS&rdquo; AND &ldquo;AS AVAILABLE&rdquo; BASIS WITHOUT WARRANTIES OF
              ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY,
              FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT. TUNEONUS DOES NOT WARRANT THAT THE SERVICE WILL
              BE ERROR-FREE, UNINTERRUPTED, OR FREE OF HARMFUL COMPONENTS.
            </p>
          </section>

          <section style={sectionStyle}>
            <h2>10. Limitation of Liability</h2>
            <p>
              TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, IN NO EVENT SHALL TUNEONUS, ITS DIRECTORS, EMPLOYEES,
              OR PARTNERS BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES,
              INCLUDING BUT NOT LIMITED TO LOSS OF DATA, PHYSICAL INJURY, OR OTHER INTANGIBLE LOSSES RESULTING FROM YOUR
              ACCESS TO OR USE OF (OR INABILITY TO USE) FITONUS OR ITS AI COACH FEATURES.
            </p>
          </section>

          <section style={sectionStyle}>
            <h2>11. Changes to Terms</h2>
            <p>
              TuneOnus may modify these Terms at any time. Changes will be posted on this page with an updated Effective
              Date. Your continued use of FitOnus after changes are posted constitutes your acceptance of the revised
              Terms.
            </p>
          </section>

          <section style={sectionStyle}>
            <h2>12. Contact Information</h2>
            <p>If you have any questions about these Terms, please contact:</p>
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
              Privacy Policy:{' '}
              <Link href="/privacy/fitonus" style={{ color: 'var(--accent-color)' }}>
                FitOnus Privacy Policy
              </Link>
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

