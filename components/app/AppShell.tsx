"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { applyTheme, setTheme, themeStore } from "@/lib/theme";
import { signOutAction } from "@/app/(app)/(auth)/actions";
import { Icon, type IconName } from "@/components/Icons";
import styles from "./AppShell.module.css";

export type Role = "creator" | "brand" | "admin";

type NavItem = { href: string; label: string; icon: IconName };

// Only screens that exist are listed; the rest of the spec's nav arrives with the backend.
const nav: Record<Role, NavItem[]> = {
  creator: [
    { href: "/creator/dashboard", label: "Home", icon: "home" },
    { href: "/creator/campaigns", label: "Campaigns", icon: "campaign" },
    { href: "/creator/videos", label: "Videos", icon: "posts" },
    { href: "/creator/earnings", label: "Earnings", icon: "earnings" },
    { href: "/creator/withdrawals", label: "Payouts", icon: "wallet" },
  ],
  brand: [
    { href: "/brand/dashboard", label: "Home", icon: "home" },
    { href: "/brand/campaigns", label: "Campaigns", icon: "campaign" },
    { href: "/brand/campaigns/new", label: "Create", icon: "plus" },
  ],
  admin: [
    { href: "/admin", label: "Home", icon: "home" },
    { href: "/admin/approvals", label: "Approvals", icon: "review" },
    { href: "/admin/views", label: "Views", icon: "chart" },
    { href: "/admin/withdrawals", label: "Payouts", icon: "wallet" },
  ],
};

const roleLabel: Record<Role, string> = { creator: "Creator", brand: "Brand", admin: "Admin" };
const roleHome: Record<Role, string> = { creator: "/creator/dashboard", brand: "/brand/dashboard", admin: "/admin" };
const roleSettings: Record<Role, string> = { creator: "/creator/settings", brand: "/brand/settings", admin: "/admin/settings" };

function ThemeToggle() {
  const pref = useSyncExternalStore(themeStore.subscribe, themeStore.get, themeStore.getServer);
  // "system" shows whatever the OS currently resolves to.
  const isLight =
    pref === "light" || (pref === "system" && typeof window !== "undefined" && document.documentElement.dataset.appTheme === "light");
  return (
    <button
      type="button"
      className={styles.iconButton}
      onClick={() => setTheme(isLight ? "dark" : "light")}
      aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}
      title={isLight ? "Dark mode" : "Light mode"}
    >
      {isLight ? (
        <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M16 12.5A6.5 6.5 0 0 1 7.5 4a6.5 6.5 0 1 0 8.5 8.5z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="10" cy="10" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.3 4.3l1.4 1.4M14.3 14.3l1.4 1.4M4.3 15.7l1.4-1.4M14.3 5.7l1.4-1.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )}
    </button>
  );
}

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

export default function AppShell({
  role,
  account,
  demo = false,
  children,
}: {
  role: Role;
  account: string;
  /** Shows the "Demo workspace" notice; set DEMO_MODE=true only on seeded, non-production databases. */
  demo?: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // The boot script only runs on a full page load; re-apply after client-side entry from the marketing site.
  useEffect(() => applyTheme(), []);

  // Longest matching prefix wins, so /brand/campaigns/new doesn't also light up /brand/campaigns.
  const active = nav[role]
    .filter((i) => pathname === i.href || pathname.startsWith(i.href + "/"))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <div className={styles.shell}>
      <a href="#app-main" className="skip-link">
        Skip to content
      </a>

      <header className={styles.topbar}>
        <Link href={roleHome[role]} className={styles.logo}>
          <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
            <path d="M11.13 1A10 10 0 1 0 20.63 13.68A8 8 0 1 1 11.13 1Z" fill="currentColor" />
          </svg>
          <span>NOCTURNE</span>
        </Link>

        <nav aria-label={`${roleLabel[role]} navigation`} className={styles.tabs}>
          <ul>
            {nav[role].map((item) => (
              <li key={item.href}>
                <Link href={item.href} aria-current={item.href === active ? "page" : undefined}>
                  <span className={styles.tabIcon}>
                    <Icon name={item.icon} size={20} />
                  </span>
                  <span className={styles.tabLabel}>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.right}>
          <ThemeToggle />
          <form action={signOutAction}>
            <button type="submit" className={styles.iconButton} aria-label="Log out" title="Log out">
              <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M8 4H5.5A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8M12 6.5L15.5 10 12 13.5M15.5 10H8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </form>
          <Link
            href={roleSettings[role]}
            className={styles.avatar}
            aria-current={pathname === roleSettings[role] ? "page" : undefined}
            title="Profile & settings"
          >
            <span aria-hidden="true">{initials(account)}</span>
            <span className="visually-hidden">
              Profile and settings for {account} ({roleLabel[role]}, demo)
            </span>
          </Link>
        </div>
      </header>

      <div className={styles.stage}>
        <main id="app-main" className={styles.main}>
          {demo && (
            <div className={styles.demo} role="note">
              <span className={styles.demoIcon} aria-hidden="true">
                <Icon name="info" size={18} />
              </span>
              <div className={styles.demoText}>
                <strong>Demo data</strong>
                <span>This environment is seeded with fictional brands, creators and amounts. No real money moves.</span>
              </div>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
