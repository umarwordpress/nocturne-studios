import Link from "next/link";
import shell from "./AppShell.module.css";
import styles from "./Auth.module.css";

/** Centred card used by every sign-in/up screen; borrows the workspace theme tokens. */
export default function AuthFrame({
  title,
  lede,
  children,
  footer,
}: {
  title: string;
  lede?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className={shell.shell}>
      <main className={styles.page}>
        <Link href="/" className={styles.logo}>
          <svg width="24" height="24" viewBox="0 0 22 22" aria-hidden="true">
            <path d="M11.13 1A10 10 0 1 0 20.63 13.68A8 8 0 1 1 11.13 1Z" fill="currentColor" />
          </svg>
          NOCTURNE
        </Link>
        <div className={styles.card}>
          <h1>{title}</h1>
          {lede && <p className={styles.lede}>{lede}</p>}
          {children}
        </div>
        {footer && <p className={styles.footer}>{footer}</p>}
      </main>
    </div>
  );
}
