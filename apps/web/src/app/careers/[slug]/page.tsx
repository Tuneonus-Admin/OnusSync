import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Navbar from '@/shared/layout/Navbar';
import Footer from '@/shared/layout/Footer';
import RoleDetail from '@/features/careers/RoleDetail';
import { getRole, getRoles, roleFacts } from '@/features/careers/careersApi';
import styles from '@/features/careers/Careers.module.css';
import { createPageMetadata } from '@/shared/seo/metadata';

type Props = { params: Promise<{ slug: string }> };

// A static export needs at least one path. With no open roles, this placeholder renders the 404 page.
const EMPTY_SLUG = 'no-open-roles';

export const dynamicParams = false;

export async function generateStaticParams() {
  const roles = await getRoles();
  return roles.length ? roles.map(({ slug }) => ({ slug })) : [{ slug: EMPTY_SLUG }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const role = slug === EMPTY_SLUG ? null : await getRole(slug);
  if (!role) return { robots: { index: false } };
  const where = role.location ? ` (${role.location})` : '';
  return {
    ...createPageMetadata(`${role.title}${where}`, role.summary || `Apply for ${role.title} at TuneOnus.`, `/careers/${role.slug}`),
    title: { absolute: `${role.title} | Careers at TuneOnus` },
  };
}

export default async function RolePage({ params }: Props) {
  const { slug } = await params;
  const role = slug === EMPTY_SLUG ? null : await getRole(slug);
  if (!role) notFound();

  return (
    <>
      <Navbar />
      <main className={`section ${styles.page}`}>
        <div className="container">
          <header className={styles.roleHero}>
            <nav aria-label="Breadcrumb" className={styles.crumbs}>
              <Link href="/careers">Careers</Link>
              {role.department && <><span aria-hidden="true">/</span><span>{role.department}</span></>}
            </nav>
            <h1 className={styles.roleHeading}>{role.title}</h1>
            <ul className={styles.facts} aria-label="Role details">
              {roleFacts(role).map((fact) => <li key={fact}>{fact}</li>)}
            </ul>
            {role.summary && <p className={styles.heroText}>{role.summary}</p>}
          </header>
          <RoleDetail role={role} />
        </div>
      </main>
      <Footer />
    </>
  );
}
