import type { CSSProperties, ReactNode } from 'react';
import styles from './ScrollStack.module.css';

export type ScrollStackItem = { title: string; text: string; icon?: ReactNode };

/** Cards that stick and stack on top of each other while the page scrolls (pure CSS, no JS). */
export default function ScrollStack({ items }: { items: ScrollStackItem[] }) {
  return (
    <ol className={styles.stack}>
      {items.map((item, i) => (
        <li key={item.title} className={styles.item} style={{ '--i': i } as CSSProperties}>
          <article className={styles.card}>
            <span className={styles.number}>{String(i + 1).padStart(2, '0')}</span>
            <span className={styles.divider} aria-hidden="true" />
            <div className={styles.body}>
              <h3 className={styles.title}>{item.title}</h3>
              <p className={styles.text}>{item.text}</p>
            </div>
            {item.icon && <span className={styles.icon} aria-hidden="true">{item.icon}</span>}
          </article>
        </li>
      ))}
      <li className={styles.spacer} aria-hidden="true" style={{ '--n': items.length } as CSSProperties} />
    </ol>
  );
}
