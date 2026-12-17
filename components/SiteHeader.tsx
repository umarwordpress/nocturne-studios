"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import Logo from "./Logo";
import { links, navLinks } from "@/lib/site";
import styles from "./SiteHeader.module.css";

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const { scrollY, scrollYProgress } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 8));

  // Close the mobile menu on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className={styles.header} data-scrolled={scrolled || open}>
      <motion.span className={styles.progress} style={{ scaleX: scrollYProgress }} aria-hidden="true" />
      <div className={`container ${styles.bar}`}>
        <Logo />

        <nav aria-label="Main" className={styles.nav}>
          <ul onMouseLeave={() => setHovered(null)}>
            {navLinks.map((l) => (
              <li key={l.href} onMouseEnter={() => setHovered(l.href)}>
                <Link href={l.href} aria-current={pathname === l.href ? "page" : undefined}>
                  {hovered === l.href && (
                    <motion.span layoutId="nav-hover" className={styles.hoverPill} transition={{ type: "spring", bounce: 0.15, duration: 0.4 }} />
                  )}
                  <span className={styles.navLabel}>{l.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.actions}>
          <a href={links.login} className={styles.login}>
            Log in
          </a>
          <a href={links.register} className="btn btn-primary">
            Get started
          </a>
          <button
            type="button"
            className={styles.menuButton}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="visually-hidden">{open ? "Close menu" : "Open menu"}</span>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              {open ? (
                <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.6" />
              ) : (
                <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="1.6" />
              )}
            </svg>
          </button>
        </div>
      </div>

      <AnimatePresence>
      {open && (
      <motion.nav
        id="mobile-menu"
        aria-label="Mobile"
        className={styles.mobile}
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: "auto" }}
        exit={{ opacity: 0, height: 0 }}
        transition={{ duration: 0.25 }}
      >
        <ul className="container">
          {navLinks.map((l) => (
            <li key={l.href}>
              <Link href={l.href} onClick={close} aria-current={pathname === l.href ? "page" : undefined}>
                {l.label}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/contact" onClick={close}>
              Contact
            </Link>
          </li>
          <li>
            <a href={links.login}>Log in</a>
          </li>
        </ul>
      </motion.nav>
      )}
      </AnimatePresence>
    </header>
  );
}
