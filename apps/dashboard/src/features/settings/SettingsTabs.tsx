"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "@/features/blog/blog.module.css";

/** Switch between email texts and business details. */
export default function SettingsTabs() {
  const pathname = usePathname();
  const onCompany = pathname.startsWith("/settings/company");
  return (
    <nav className={styles.tabs} aria-label="Settings" style={{ marginBottom: "var(--spacing-sm)" }}>
      <Link href="/settings" className={!onCompany ? styles.chipOn : styles.chip} aria-current={!onCompany ? "page" : undefined}>Emails</Link>
      <Link href="/settings/company" className={onCompany ? styles.chipOn : styles.chip} aria-current={onCompany ? "page" : undefined}>
        Business details
      </Link>
    </nav>
  );
}
