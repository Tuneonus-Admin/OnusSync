'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import styles from './Footer.module.css';
import { canUseWebGL } from '@/shared/lib/webgl';
import SocialLinks from '@/shared/ui/SocialLinks';
import { serviceNav } from '@/features/services/content/serviceNav';
import { siteConfig } from '@/shared/lib/site';

const FooterWave = dynamic(() => import('@/shared/three/FooterWave'), { ssr: false });

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const [showWave, setShowWave] = useState(false);
  const footerRef = React.useRef<HTMLElement>(null);
  useEffect(() => {
    const footer = footerRef.current;
    if (!footer || !canUseWebGL()) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShowWave(true);
        observer.disconnect();
      }
    }, { rootMargin: '200px' });
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  return (
    <footer ref={footerRef} className={styles.footer}>
      {showWave && <FooterWave />}
      <div className={`container ${styles.container}`}>
        <div className={styles.grid}>
          {/* Brand Column */}
          <div className={styles.brandCol}>
            <Link href="/" className={styles.logo}>
              <Image src="/icon.svg" alt="" width={42} height={42} className={styles.logoIcon} />
              <span className={styles.logoText}>Tune<span>Onus</span></span>
            </Link>
            <p className={styles.description}>
              Custom AI product, web application, mobile app, SaaS, automation, and backend development.
            </p>
          </div>

          {/* Links Columns */}
          <div className={styles.linksCol}>
            <h2 className={styles.columnTitle}>Company</h2>
            <ul className={styles.linkList}>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/services">Services</Link></li>
              <li><Link href="/industries">Industries</Link></li>
              <li><Link href="/apps">Apps</Link></li>
              <li><Link href="/case-studies">Case Studies</Link></li>
              <li><Link href="/blog">Blog</Link></li>
              <li><Link href="/careers">Careers</Link></li>
              <li><Link href="/#portfolio">Portfolio</Link></li>
              <li><Link href="/#faq">FAQ</Link></li>
              <li><Link href="/contact-us">Contact</Link></li>
            </ul>
          </div>

          <div className={styles.linksCol}>
            <h2 className={styles.columnTitle}>Services</h2>
            <ul className={styles.linkList}>
              {serviceNav.map(({ slug, shortName }) => (
                <li key={slug}><Link href={`/services/${slug}`}>{shortName}</Link></li>
              ))}
            </ul>
          </div>

          <div className={styles.linksCol}>
            <h2 className={styles.columnTitle}>Connect</h2>
            <ul className={styles.linkList}>
              <li><a href={`mailto:${siteConfig.email}`}>Email Us</a></li>
            </ul>
            <SocialLinks />
          </div>
        </div>

        <div className={styles.bottom}>
          <p>&copy; {currentYear} TuneOnus. All rights reserved.</p>
          <div className={styles.legalLinks}>
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/privacy/paisiq">PaisiQ Privacy</Link>
            <Link href="/privacy/tunestack">TuneStack Privacy</Link>
            <Link href="/privacy/fitonus">FitOnus Privacy</Link>
            <Link href="/terms">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
