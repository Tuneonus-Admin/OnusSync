import styles from './Contact.module.css';
import { ScrollReveal } from '@/shared/ui/ScrollReveal';
import SocialLinks from '@/shared/ui/SocialLinks';
import { siteConfig } from '@/shared/lib/site';
import ContactForm from './ContactForm';
import type { FormSource } from './contactOptions';

export default function Contact({ source = 'home-form' }: { source?: FormSource }) {
  return (
    <section id="contact-form" className={`section ${styles.contactSection}`}>
      <div className="container">
        <ScrollReveal>
          <div className={`section-header text-center ${styles.header}`}>
            <span className={styles.eyebrow}>Start a conversation</span>
            <h2>Discuss Your Software Project</h2>
            <p className="section-subtitle">
              Share your product goal, current stage, key users, and the technical help you need. You can also email us directly at{' '}
              <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>.
            </p>
          </div>
        </ScrollReveal>

        <div className={styles.layout}>
          <ScrollReveal direction="right" className={styles.reveal}>
            <aside className={styles.guide} aria-labelledby="contact-guide-title">
              <span className={styles.guideLabel}>A useful starting point</span>
              <h3 id="contact-guide-title">Help us understand the project</h3>
              <p>You do not need a complete specification. A short outline of these details is enough to begin.</p>
              <ul>
                <li><span>01</span>Your product goal and intended users</li>
                <li><span>02</span>The current product or project stage</li>
                <li><span>03</span>The technical support you need</li>
              </ul>
              <a className={styles.emailLink} href={`mailto:${siteConfig.email}`}>{siteConfig.email} <span aria-hidden="true">→</span></a>
              <SocialLinks />
            </aside>
          </ScrollReveal>
          <ScrollReveal direction="left" className={styles.reveal}>
            <div className={styles.formContainer}>
              <ContactForm idPrefix="inline" source={source} />
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
