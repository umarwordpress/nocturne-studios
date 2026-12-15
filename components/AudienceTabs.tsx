"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { brandFeatures, creatorFeatures, links } from "@/lib/site";
import styles from "./AudienceTabs.module.css";

const tabs = [
  {
    id: "creators",
    label: "For creators",
    title: "Get paid for the reach you already have.",
    features: creatorFeatures,
    cta: { href: links.registerCreator, label: "Join as a creator" },
    more: { href: "/creators", label: "More for creators" },
  },
  {
    id: "brands",
    label: "For brands",
    title: "Pay for measured views, within a budget you control.",
    features: brandFeatures,
    cta: { href: links.registerBrand, label: "Launch a campaign" },
    more: { href: "/brands", label: "More for brands" },
  },
];

export default function AudienceTabs() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const tab = tabs[active];

  // Arrow keys move between tabs, per the WAI-ARIA tabs pattern.
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const next = (active + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    setActive(next);
    refs.current[next]?.focus();
  };

  return (
    <div>
      <div className={styles.switchRow}>
        <div role="tablist" aria-label="Audience" className={styles.switch} onKeyDown={onKeyDown}>
          {tabs.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={i === active}
              aria-controls={`panel-${t.id}`}
              tabIndex={i === active ? 0 : -1}
              className={styles.tab}
              onClick={() => setActive(i)}
            >
              {i === active && (
                <motion.span layoutId="audience-pill" className={styles.pill} transition={{ type: "spring", bounce: 0.2, duration: 0.5 }} />
              )}
              <span className={styles.tabLabel}>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={tab.id}
        role="tabpanel"
        id={`panel-${tab.id}`}
        aria-labelledby={`tab-${tab.id}`}
        className={styles.panel}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.3 }}
      >
        <h3 className={styles.title}>{tab.title}</h3>
        <ul className={styles.grid}>
          {tab.features.map((f, i) => (
            <li key={f.title} className="card">
              <span className={`${styles.num} num`} aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h4>{f.title}</h4>
              <p>{f.body}</p>
            </li>
          ))}
        </ul>
        <div className={`btn-row ${styles.actions}`}>
          <a href={tab.cta.href} className="btn btn-primary">
            {tab.cta.label}
          </a>
          <Link href={tab.more.href} className="btn btn-secondary">
            {tab.more.label}
          </Link>
        </div>
      </motion.div>
      </AnimatePresence>
    </div>
  );
}
