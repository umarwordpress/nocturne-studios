import Link from "next/link";
import { formatMoney, type Currency } from "@/lib/format";
import styles from "./ui.module.css";

export function PageHeader({
  title,
  description,
  back,
  actions,
  person,
}: {
  title: string;
  description?: React.ReactNode;
  back?: { href: string; label: string };
  actions?: React.ReactNode;
  /** Shows an avatar and the account name above the title, as on a home screen. */
  person?: string;
}) {
  const heading = person ? (
    <div className={styles.kicker}>
      <span className={styles.kickerAvatar} aria-hidden="true">
        {person
          .split(" ")
          .map((w) => w[0])
          .slice(0, 2)
          .join("")}
      </span>
      <div>
        <span className={styles.kickerName}>{person}</span>
        <h1>{title}</h1>
      </div>
    </div>
  ) : (
    <h1>{title}</h1>
  );
  return (
    <header className={styles.pageHeader}>
      <div>
        {back && (
          <Link href={back.href} className={styles.back}>
            ← {back.label}
          </Link>
        )}
        {heading}
        {description && <p className={styles.pageDesc}>{description}</p>}
      </div>
      {actions && <div className={styles.headerActions}>{actions}</div>}
    </header>
  );
}

const toneClass = { success: "toneSuccess", warning: "toneWarning", danger: "toneDanger" } as const;

export function StatGrid({ children }: { children: React.ReactNode }) {
  return <dl className={styles.statGrid}>{children}</dl>;
}

export function Stat({
  label,
  value,
  note,
  tone,
}: {
  label: string;
  value: React.ReactNode;
  note?: React.ReactNode;
  tone?: "success" | "warning" | "danger";
}) {
  return (
    <div className={styles.stat}>
      <dt>{label}</dt>
      <dd className={`num ${tone ? styles[toneClass[tone]] : ""}`}>{value}</dd>
      {note && <dd className={styles.statNote}>{note}</dd>}
    </div>
  );
}

export function Panel({
  title,
  description,
  actions,
  children,
  flush,
}: {
  title?: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  flush?: boolean;
}) {
  return (
    <section className={styles.panel}>
      {(title || actions) && (
        <div className={styles.panelHead}>
          <div>
            {title && <h2>{title}</h2>}
            {description && <p>{description}</p>}
          </div>
          {actions}
        </div>
      )}
      <div className={flush ? styles.flush : styles.panelBody}>{children}</div>
    </section>
  );
}

const tones: Record<string, string> = {
  Active: "info",
  Tracking: "info",
  Scheduled: "neutral",
  Draft: "neutral",
  Estimated: "neutral",
  Final: "neutral",
  "Pending approval": "warning",
  Pending: "warning",
  "Under review": "warning",
  Processing: "warning",
  Paused: "warning",
  Open: "warning",
  Approved: "success",
  Paid: "success",
  Completed: "success",
  Adjusted: "warning",
  Rejected: "danger",
  Expired: "neutral",
  Error: "danger",
};

export function Badge({ status }: { status: string }) {
  return <span className={`${styles.badge} ${styles[tones[status] ?? "neutral"]}`}>{status}</span>;
}

export function Money({ minor, currency }: { minor: number; currency: Currency }) {
  return <span className="num">{formatMoney(minor, currency)}</span>;
}

export function BrandMark({ initials, size = 36 }: { initials: string; size?: number }) {
  return (
    <span className={styles.brandMark} style={{ width: size, height: size }} aria-hidden="true">
      {initials}
    </span>
  );
}

/** Horizontal meter with a text equivalent, so it isn't colour-only. */
export function Meter({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className={styles.meter}>
      <div
        className={styles.meterTrack}
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-label={label}
      >
        <span style={{ width: `${pct}%` }} />
      </div>
      <span className={`${styles.meterText} num`}>{pct}% used</span>
    </div>
  );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className={styles.empty}>
      <p className={styles.emptyTitle}>{title}</p>
      <p>{body}</p>
      {action && <div className={styles.emptyAction}>{action}</div>}
    </div>
  );
}

export function Callout({ tone = "info", children }: { tone?: "info" | "warning" | "danger"; children: React.ReactNode }) {
  return <div className={`${styles.callout} ${styles["callout-" + tone]}`}>{children}</div>;
}

/** Table wrapper: scrolls horizontally on small screens instead of squashing columns. */
export function Table({ children, caption }: { children: React.ReactNode; caption: string }) {
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <caption className="visually-hidden">{caption}</caption>
        {children}
      </table>
    </div>
  );
}

/** Pill tabs that switch a view through the URL (?tab=…), so they work without JavaScript. */
export function Segmented({
  items,
  current,
  label,
}: {
  items: { key: string; label: string; href: string; count?: number }[];
  current: string;
  label: string;
}) {
  return (
    <nav aria-label={label} className={styles.segmented}>
      {items.map((i) => (
        <Link key={i.key} href={i.href} aria-current={i.key === current ? "page" : undefined} scroll={false}>
          {i.label}
          {i.count !== undefined && <span className={styles.count}>{i.count}</span>}
        </Link>
      ))}
    </nav>
  );
}

export const ui = styles;
