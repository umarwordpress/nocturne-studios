import Link from "next/link";
import Logo from "./Logo";
import { contactEmail, footerColumns } from "@/lib/site";
import styles from "./SiteFooter.module.css";

export default function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.grid}`}>
        <div className={styles.brand}>
          <Logo />
          <p>
            Performance-based campaigns between brands and creators, measured through official
            platform APIs.
          </p>
          <a href={`mailto:${contactEmail}`} className="text-link">
            {contactEmail}
          </a>
        </div>

        {footerColumns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className={styles.colTitle}>{col.title}</h2>
            <ul>
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className={`container ${styles.base}`}>
        <p>© {new Date().getFullYear()} Nocturne Media. All rights reserved.</p>
      </div>
    </footer>
  );
}
