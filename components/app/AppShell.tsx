"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { applyTheme, setTheme, themeStore, type ThemePref } from "@/lib/theme";
import { signOutAction } from "@/app/(app)/(auth)/actions";
import { Icon, type IconName } from "@/components/Icons";
import styles from "./AppShell.module.css";

export type Role = "creator" | "brand" | "admin";

// `label` is the short name for the mobile tab bar; `full` is shown in the sidebar.
type NavItem = { href: string; label: string; icon: IconName; full?: string };

// Only screens that exist are listed; the rest of the spec's nav arrives with the backend.
const nav: Record<Role, NavItem[]> = {
  creator: [
    { href: "/creator/dashboard", label: "Home", icon: "home", full: "Overview" },
    { href: "/creator/campaigns", label: "Campaigns", icon: "campaign", full: "Discover campaigns" },
    { href: "/creator/videos", label: "Videos", icon: "posts", full: "My videos" },
    { href: "/creator/earnings", label: "Earnings", icon: "earnings" },
    { href: "/creator/withdrawals", label: "Payouts", icon: "wallet", full: "Withdrawals" },
  ],
  brand: [
    { href: "/brand/dashboard", label: "Home", icon: "home", full: "Overview" },
    { href: "/brand/campaigns", label: "Campaigns", icon: "campaign", full: "My campaigns" },
    { href: "/brand/campaigns/new", label: "Create", icon: "plus", full: "New campaign" },
  ],
  admin: [
    { href: "/admin", label: "Home", icon: "home", full: "Overview" },
    { href: "/admin/approvals", label: "Approvals", icon: "review" },
    { href: "/admin/users", label: "Users", icon: "users" },
    { href: "/admin/views", label: "Views", icon: "chart", full: "View reports" },
    { href: "/admin/earnings", label: "Earnings", icon: "earnings" },
    { href: "/admin/withdrawals", label: "Payouts", icon: "wallet", full: "Withdrawals" },
  ],
};

const roleLabel: Record<Role, string> = { creator: "Creator", brand: "Brand", admin: "Admin" };
const roleHome: Record<Role, string> = { creator: "/creator/dashboard", brand: "/brand/dashboard", admin: "/admin" };
const roleSettings: Record<Role, string> = { creator: "/creator/settings", brand: "/brand/settings", admin: "/admin/settings" };

const themeOptions: { value: ThemePref; label: string; icon: React.ReactNode }[] = [
  {
    value: "light",
    label: "Light",
    icon: (
      <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.3 4.3l1.4 1.4M14.3 14.3l1.4 1.4M4.3 15.7l1.4-1.4M14.3 5.7l1.4-1.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    value: "dark",
    label: "Dark",
    icon: (
      <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
        <path d="M16 12.5A6.5 6.5 0 0 1 7.5 4a6.5 6.5 0 1 0 8.5 8.5z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    value: "system",
    label: "System",
    icon: (
      <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
        <rect x="2.5" y="3.5" width="15" height="10" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M7 17h6M10 13.5V17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
];

/** Account menu: who is signed in, theme, settings and sign-out. Native popover gives Esc, outside-click and focus return. */
function ProfileMenu({ role, account, email, pathname }: { role: Role; account: string; email: string; pathname: string }) {
  const pref = useSyncExternalStore(themeStore.subscribe, themeStore.get, themeStore.getServer);
  const ref = useRef<HTMLDivElement>(null);
  const close = () => ref.current?.hidePopover();

  return (
    <>
      <button
        type="button"
        popoverTarget="profile-menu"
        className={styles.avatar}
        data-current={pathname === roleSettings[role] || undefined}
        aria-label={`Account menu for ${account}`}
      >
        <span aria-hidden="true">{initials(account)}</span>
      </button>

      <div id="profile-menu" popover="auto" ref={ref} className={styles.menu}>
        <div className={styles.menuHead}>
          <span className={`${styles.avatar} ${styles.avatarLg}`} aria-hidden="true">
            {initials(account)}
          </span>
          <div className={styles.menuWho}>
            <strong>{account}</strong>
            <span>{email}</span>
            <span className={styles.menuRole}>{roleLabel[role]}</span>
          </div>
        </div>

        <fieldset className={styles.menuSection}>
          <legend className={styles.menuLabel}>Theme</legend>
          <div className={styles.themeSwitch}>
            {themeOptions.map((t) => (
              <label key={t.value} data-checked={pref === t.value || undefined}>
                <input
                  type="radio"
                  name="app-theme"
                  value={t.value}
                  checked={pref === t.value}
                  onChange={() => setTheme(t.value)}
                  className="visually-hidden"
                />
                {t.icon}
                {t.label}
              </label>
            ))}
          </div>
        </fieldset>

        <nav className={styles.menuLinks} aria-label="Account">
          {menuLinks[role].map((l) => (
            <Link key={l.href} href={l.href} onClick={close} aria-current={pathname === l.href ? "page" : undefined}>
              <Icon name={l.icon} size={18} />
              {l.label}
            </Link>
          ))}
        </nav>

        <form action={signOutAction} className={styles.menuFoot}>
          <button type="submit">
            <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M8 4H5.5A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8M12 6.5L15.5 10 12 13.5M15.5 10H8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Log out
          </button>
        </form>
      </div>
    </>
  );
}

const menuLinks: Record<Role, NavItem[]> = {
  creator: [
    { href: "/creator/settings", label: "Profile & settings", icon: "settings" },
    { href: "/creator/withdrawals", label: "Payout account", icon: "wallet" },
    { href: "/creator/earnings", label: "Earnings", icon: "earnings" },
  ],
  brand: [
    { href: "/brand/settings", label: "Brand profile & settings", icon: "settings" },
    { href: "/brand/campaigns", label: "My campaigns", icon: "campaign" },
  ],
  admin: [
    { href: "/admin/settings", label: "Profile & settings", icon: "settings" },
    { href: "/admin/withdrawals", label: "Payout requests", icon: "wallet" },
  ],
};

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

export default function AppShell({
  role,
  account,
  email,
  demo = false,
  children,
}: {
  role: Role;
  account: string;
  email: string;
  /** Shows the "Demo workspace" notice; set DEMO_MODE=true only on seeded, non-production databases. */
  demo?: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // The boot script only runs on a full page load; re-apply after client-side entry from the marketing site.
  useEffect(() => applyTheme(), []);

  // Longest matching prefix wins, so /brand/campaigns/new doesn't also light up /brand/campaigns.
  // The home tab ("/admin") is a prefix of every admin URL, so it only matches exactly.
  const active = nav[role]
    .filter((i) => pathname === i.href || (i.href !== roleHome[role] && pathname.startsWith(i.href + "/")))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <div className={`${styles.shell} ${styles.frame}`}>
      <a href="#app-main" className="skip-link">
        Skip to content
      </a>

      <aside className={styles.sidebar}>
        <Link href={roleHome[role]} className={styles.logo}>
          <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
            <path d="M11.13 1A10 10 0 1 0 20.63 13.68A8 8 0 1 1 11.13 1Z" fill="currentColor" />
          </svg>
          <span>
            Nocturne <span className={styles.logoLight}>Media</span>
          </span>
        </Link>

        <nav aria-label={`${roleLabel[role]} navigation`} className={styles.tabs}>
          <p className={styles.sideTitle}>{roleLabel[role]}</p>
          <ul>
            {nav[role].map((item) => (
              <li key={item.href}>
                <Link href={item.href} aria-current={item.href === active ? "page" : undefined}>
                  <span className={styles.tabIcon}>
                    <Icon name={item.icon} size={18} />
                  </span>
                  <span className={styles.tabLabel}>{item.label}</span>
                  <span className={styles.tabFull}>{item.full ?? item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.account}>
          <ProfileMenu role={role} account={account} email={email} pathname={pathname} />
          <div className={styles.accountWho}>
            <strong>{account}</strong>
            <span>{roleLabel[role]} account</span>
          </div>
        </div>
      </aside>

      <div className={styles.stage}>
        <main id="app-main" className={styles.main}>
          {demo && (
            <div className={styles.demo} role="note">
              <span className="badge-demo">Demo data</span>
              <span className={styles.demoText}>
                This environment is seeded with fictional brands, creators and amounts. No real money moves.
              </span>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
