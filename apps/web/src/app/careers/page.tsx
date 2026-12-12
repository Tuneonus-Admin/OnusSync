import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/shared/layout/Navbar';
import Footer from '@/shared/layout/Footer';
import RoleCard from '@/features/careers/RoleCard';
import { getRoles, type RoleSummary } from '@/features/careers/careersApi';
import styles from '@/features/careers/Careers.module.css';
import { createPageMetadata } from '@/shared/seo/metadata';

const description =
  'Careers at TuneOnus: open roles in AI products, web and mobile apps, automation and backend systems. See open positions and apply online.';

export const metadata: Metadata = {
  ...createPageMetadata('Careers', description, '/careers'),
  title: { absolute: 'Careers | TuneOnus' },
};

function byDepartment(roles: RoleSummary[]) {
  const groups = new Map<string, RoleSummary[]>();
  for (const role of roles) {
    const key = role.department || 'Open roles';
    groups.set(key, [...(groups.get(key) ?? []), role]);
  }
  return [...groups.entries()];
}

export default async function CareersPage() {
  const roles = await getRoles();
  const groups = byDepartment(roles);

  return (
    <>
      <Navbar />
      <main className={`section ${styles.page}`}>
        <div className="container">
          <header className={styles.hero}>
            <span className={styles.badge}><span className={styles.dot} aria-hidden="true" /> Careers</span>
            <h1 className={styles.heroTitle}>
              <span>Work on real products</span>
              <span className={styles.heroHighlight}>with TuneOnus.</span>
            </h1>
            <p className={styles.heroText}>
              We build AI products, web and mobile apps, automation and backend systems, for clients and for our own
              apps like PaisiQ, TuneStack, OnusSync and FitOnus.
            </p>
            <div className={styles.heroActions}>
              <a href="#open-positions" className={styles.solidButton}>See open roles <span aria-hidden="true">↓</span></a>
              <Link href="/about" className={styles.ghostButton}>About TuneOnus</Link>
            </div>
          </header>

          <section id="open-positions" aria-labelledby="open-positions-title">
            <div className={styles.sectionHead}>
              <h2 id="open-positions-title">Open positions</h2>
              <p>Pick a role to read the details and apply online.</p>
            </div>

            {groups.length ? (
              <div className={styles.groups}>
                {groups.map(([dept, list]) => (
                  <div key={dept}>
                    <h3 className={styles.groupTitle}>{dept}</h3>
                    <div className={styles.roles}>
                      {list.map((role) => <RoleCard key={role.slug} role={role} />)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.empty}>
                <h3>No open roles right now</h3>
                <p>New roles are posted here when they open. You can still introduce yourself through our contact form.</p>
                <Link href="/#contact-form" className={styles.ghostButton}>Contact us</Link>
              </div>
            )}

            {groups.length > 0 && (
              <div className={styles.openBox}>
                <h3>Don&apos;t see a role that fits?</h3>
                <p>Tell us about yourself through our contact form, and we will keep you in mind for future roles.</p>
                <Link href="/#contact-form" className={styles.ghostButton}>Contact us</Link>
              </div>
            )}
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
