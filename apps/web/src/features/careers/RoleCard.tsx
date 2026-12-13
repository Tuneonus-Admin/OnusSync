import Link from 'next/link';
import { roleFacts, type RoleSummary } from './careersApi';
import styles from './Careers.module.css';

/** One open role in the /careers list. Layout follows the reference job card. */
export default function RoleCard({ role }: { role: RoleSummary }) {
  return (
    <Link href={`/careers/${role.slug}`} className={styles.roleCard}>
      <div className={styles.roleMain}>
        <h3 className={styles.roleTitle}>{role.title}</h3>
        <ul className={styles.facts} aria-label="Role details">
          {roleFacts(role).map((fact) => <li key={fact}>{fact}</li>)}
        </ul>
        {role.summary && <p className={styles.roleSummary}>{role.summary}</p>}
      </div>
      <div className={styles.roleAction} aria-hidden="true">
        <span className={styles.applyTag}>Apply</span>
        <span className={styles.arrow}>→</span>
      </div>
    </Link>
  );
}
