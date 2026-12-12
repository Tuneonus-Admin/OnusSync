"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "@/features/blog/blog.module.css";

/** Switch between roles and applications. */
export default function CareersTabs() {
  const pathname = usePathname();
  const onApps = pathname.startsWith("/careers/applications");
  return (
    <nav className={styles.tabs} aria-label="Careers" style={{ marginBottom: "var(--spacing-sm)" }}>
      <Link href="/careers" className={!onApps ? styles.chipOn : styles.chip} aria-current={!onApps ? "page" : undefined}>Roles</Link>
      <Link href="/careers/applications" className={onApps ? styles.chipOn : styles.chip} aria-current={onApps ? "page" : undefined}>
        Applications
      </Link>
    </nav>
  );
}
