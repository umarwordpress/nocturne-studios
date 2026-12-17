import Link from "next/link";
import shell from "./AppShell.module.css";
import styles from "./Auth.module.css";

const proof = ["Views read from official platform APIs", "Rules written before anyone joins", "Every earning reviewed before payout"];

/** Split screen used by every sign-in/up screen: form on the left, brand panel on the right. */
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
    <div className={`${shell.shell} ${styles.split}`}>
      <main className={styles.page}>
        <Link href="/" className={styles.logo}>
          <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
            <path d="M11.13 1A10 10 0 1 0 20.63 13.68A8 8 0 1 1 11.13 1Z" fill="currentColor" />
          </svg>
          <span>
            Nocturne <span className={styles.logoLight}>Media</span>
          </span>
        </Link>

        <div className={styles.card}>
          <h1>{title}</h1>
          {lede && <p className={styles.lede}>{lede}</p>}
          {children}
          {footer && <p className={styles.footer}>{footer}</p>}
        </div>

        <p className={styles.legal}>
          <Link href="/terms">Terms</Link> · <Link href="/privacy">Privacy</Link> · <Link href="/contact">Help</Link>
        </p>
      </main>

      <aside className={styles.brand} aria-hidden="true">
        <div className={styles.brandInner}>
          <p className={styles.brandPill}>Creator campaigns</p>
          <p className={styles.brandTitle}>
            Paid on <span>measured views.</span>
          </p>
          <p className={styles.brandBody}>
            Brands set the brief and the budget. Creators post and submit their videos. Every amount is reviewed
            before it can be withdrawn.
          </p>
          <ul className={styles.brandProof}>
            {proof.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
