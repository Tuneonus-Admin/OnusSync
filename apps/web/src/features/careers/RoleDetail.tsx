'use client';

import { useState } from 'react';
import ApplyForm from './ApplyForm';
import type { Role } from './careersApi';
import styles from './Careers.module.css';

type Tab = 'overview' | 'application';

/** Role page body: Overview and Application tabs with a details sidebar, as in the reference. */
export default function RoleDetail({ role }: { role: Role }) {
  const [tab, setTab] = useState<Tab>('overview');
  const openApplication = () => {
    setTab('application');
    requestAnimationFrame(() => document.getElementById('role-tabs')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };
  const details = [
    { label: 'Department', value: role.department },
    { label: 'Location', value: role.location },
    { label: 'Type', value: role.employmentType },
    { label: 'Work mode', value: role.workMode },
  ].filter((d) => d.value);

  return (
    <>
      <div id="role-tabs" className={styles.tabs} role="tablist" aria-label="Role">
        {(['overview', 'application'] as const).map((t) => (
          <button key={t} type="button" role="tab" id={`tab-${t}`} aria-selected={tab === t} aria-controls={`panel-${t}`}
            className={tab === t ? styles.tabOn : styles.tab} onClick={() => setTab(t)}>
            {t === 'overview' ? 'Overview' : 'Application'}
          </button>
        ))}
      </div>

      <div className={styles.detailGrid}>
        <aside className={styles.detailSide}>
          {details.length > 0 && (
            <dl className={styles.detailList}>
              {details.map((d) => <div key={d.label}><dt>{d.label}</dt><dd>{d.value}</dd></div>)}
            </dl>
          )}
          {tab === 'overview' && (
            <button type="button" className={styles.ghostButton} onClick={openApplication}>Apply now</button>
          )}
        </aside>

        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className={styles.detailMain}>
          {tab === 'overview' ? (
            <>
              {/* descriptionHtml is made by the TuneOnus API from Markdown, with all typed HTML escaped. */}
              <div className={styles.prose} dangerouslySetInnerHTML={{ __html: role.descriptionHtml }} />
              <button type="button" className={`${styles.solidButton} ${styles.applyBottom}`} onClick={openApplication}>
                Apply for this role
              </button>
            </>
          ) : (
            <ApplyForm roleSlug={role.slug} roleTitle={role.title} />
          )}
        </div>
      </div>
    </>
  );
}
