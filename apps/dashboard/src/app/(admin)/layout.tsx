"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Briefcase, ExternalLink, FileText, Inbox, LayoutDashboard, LogOut, Menu, Receipt, Settings, X } from "lucide-react";
import { useAuth } from "@/lib/auth";
import ConfirmDialog from "@/components/ConfirmDialog";
import styles from "./shell.module.css";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/leads", label: "Leads", icon: Inbox },
  { href: "/blog", label: "Blog", icon: FileText },
  { href: "/careers", label: "Careers", icon: Briefcase },
  { href: "/invoices", label: "Invoices", icon: Receipt },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, status, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  useEffect(() => {
    if (status === "signed-out") router.replace("/login");
  }, [status, router]);

  if (status !== "signed-in" || !user) {
    return (
      <div className="center-screen">
        <div className="spinner" role="status" aria-label="Loading" />
      </div>
    );
  }

  const current = NAV.find((n) => pathname.startsWith(n.href));

  return (
    <div className={styles.shell}>
      <aside className={`${styles.sidebar} ${menuOpen ? styles.open : ""}`}>
        <Link href="/dashboard" className={styles.brand} onClick={() => setMenuOpen(false)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.svg" alt="" width={32} height={32} />
          <span>TuneOnus <em>Admin</em></span>
        </Link>

        <nav className={styles.nav} aria-label="Main">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} onClick={() => setMenuOpen(false)}
              className={`${styles.navItem} ${pathname.startsWith(href) ? styles.active : ""}`}>
              <Icon size={18} /> {label}
            </Link>
          ))}
        </nav>

        <div className={styles.sideFooter}>
          <a href="https://www.tuneonus.com" target="_blank" rel="noopener noreferrer" className={styles.navItem}>
            <ExternalLink size={18} /> View website
          </a>
          <button type="button" className={styles.navItem} onClick={() => setConfirmLogout(true)}>
            <LogOut size={18} /> Sign out
          </button>
        </div>
      </aside>
      {menuOpen && <button type="button" className={styles.scrim} aria-label="Close menu" onClick={() => setMenuOpen(false)} />}

      <div className={styles.main}>
        <header className={styles.topbar}>
          <button type="button" className={`btn btn-icon ${styles.menuBtn}`} aria-label="Open menu"
            onClick={() => setMenuOpen((v) => !v)}>
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <h1 className={styles.pageTitle}>{current?.label ?? "Admin"}</h1>
          <div className={styles.user}>
            <div className={styles.userText}>
              <strong>{user.name}</strong>
              <span className="muted">{user.email}</span>
            </div>
            <span className={styles.avatar} aria-hidden>{user.name.charAt(0).toUpperCase()}</span>
          </div>
        </header>
        <main className={styles.content}>{children}</main>
      </div>

      <ConfirmDialog
        open={confirmLogout}
        title="Sign out?"
        message="You will need to sign in again to open the dashboard."
        confirmLabel="Sign out"
        onConfirm={() => { setConfirmLogout(false); void signOut(); }}
        onCancel={() => setConfirmLogout(false)}
      />
    </div>
  );
}
