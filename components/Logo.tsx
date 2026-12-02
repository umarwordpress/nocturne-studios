import Link from "next/link";
import styles from "./SiteHeader.module.css";

export default function Logo() {
  return (
    <Link href="/" className={styles.logo} aria-label="Nocturne Media home">
      {/* Crescent mark: disc (11,11,r10) minus disc (15,8,r8). A path, not a mask, so no duplicate ids. */}
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <path d="M11.13 1A10 10 0 1 0 20.63 13.68A8 8 0 1 1 11.13 1Z" fill="currentColor" />
      </svg>
      <span>
        Nocturne<span className={styles.logoLight}> Media</span>
      </span>
    </Link>
  );
}
