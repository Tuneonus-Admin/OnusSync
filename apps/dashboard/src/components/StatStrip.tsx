import styles from "./StatStrip.module.css";

/** A plain row of numbers above an admin list. */
export default function StatStrip({ items, label }: { items: { label: string; value: string | number }[]; label: string }) {
  if (!items.length) return null;
  return (
    <section className={`card ${styles.strip}`} aria-label={label}>
      {items.map((i) => (
        <div key={i.label} className={styles.item}>
          <span className={styles.value}>{i.value}</span>
          <span className={styles.label}>{i.label}</span>
        </div>
      ))}
    </section>
  );
}
