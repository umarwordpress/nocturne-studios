import { footerColumns } from "@/lib/site-data";
import styles from "./Footer.module.css";

const socials = [
  {
    label: "X",
    href: "#",
    path: "M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.66l7.73-8.84L1.25 2.25h6.83l4.71 6.23zm-1.16 17.52h1.84L7.02 4.13H5.05z",
  },
  {
    label: "Discord",
    href: "#",
    path: "M20.32 4.37A19.8 19.8 0 0 0 15.43 3a13.9 13.9 0 0 0-.63 1.28 18.3 18.3 0 0 0-5.6 0A13.4 13.4 0 0 0 8.56 3a19.7 19.7 0 0 0-4.89 1.37C.57 8.98-.27 13.47.15 17.9a19.9 19.9 0 0 0 6 3.04 14.6 14.6 0 0 0 1.29-2.09 13 13 0 0 1-2.03-.97l.5-.39a14.2 14.2 0 0 0 12.18 0l.5.39a13 13 0 0 1-2.03.97 14.4 14.4 0 0 0 1.28 2.09 19.8 19.8 0 0 0 6.01-3.04c.5-5.13-.84-9.58-3.53-13.53zM8.02 15.2c-1.18 0-2.16-1.08-2.16-2.42s.95-2.43 2.16-2.43c1.2 0 2.18 1.09 2.16 2.43 0 1.34-.96 2.42-2.16 2.42zm7.96 0c-1.18 0-2.16-1.08-2.16-2.42s.96-2.43 2.16-2.43 2.18 1.09 2.16 2.43c0 1.34-.95 2.42-2.16 2.42z",
  },
  {
    label: "Twitch",
    href: "#",
    path: "M4.27 2 2 6.54v14.72h5.11V24h2.84l2.84-2.74h4.26L23 15.58V2zm16.46 12.63-3.13 3.03h-4.83l-2.84 2.74v-2.74H5.7V4.11h15.03zM17.65 8v5.46h-1.99V8zm-5.4 0v5.46h-1.99V8z",
  },
  {
    label: "YouTube",
    href: "#",
    path: "M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.51A3.02 3.02 0 0 0 .5 6.2C0 8.07 0 12 0 12s0 3.93.5 5.8a3.02 3.02 0 0 0 2.12 2.14c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.8zM9.55 15.57V8.43L15.82 12z",
  },
];

function MoonMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <a href="#main" className={styles.logo}>
            <span className={styles.logoIcon}>
              <MoonMark />
            </span>
            Nocturne Studios
          </a>
          <p>
            A gaming marketing agency built for creators, streamers, and studios who want their
            work in front of the players who&apos;ll actually love it.
          </p>
        </div>

        {footerColumns.map((column) => (
          <div key={column.heading} className={styles.col}>
            <h3>{column.heading}</h3>
            <ul>
              {column.links.map((link) => (
                <li key={link.label}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className={styles.bottom}>
        <p>© {new Date().getFullYear()} Nocturne Studios. All rights reserved.</p>
        <div className={styles.social}>
          {socials.map((social) => (
            <a
              key={social.label}
              href={social.href}
              className={styles.socialLink}
              aria-label={social.label}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={social.path} />
              </svg>
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
