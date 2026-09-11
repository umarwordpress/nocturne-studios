"use client";

import { useEffect, useRef } from "react";
import { Stagger, StaggerItem } from "./motion/Stagger";
import { stats } from "@/lib/site-data";
import styles from "./Stats.module.css";

const DURATION = 1400;

/**
 * Renders the final figure on the server, then animates the DOM node directly
 * once it scrolls into view. Writing to the node rather than through state
 * keeps the count-up out of React's render cycle — and means the real number is
 * always in the HTML for search engines and no-JS visitors.
 */
function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const target = Number(value);
    if (Number.isNaN(target)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    const decimals = value.includes(".") ? value.split(".")[1].length : 0;
    let frame = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.disconnect();

          const start = performance.now();
          const tick = (now: number) => {
            const p = Math.min((now - start) / DURATION, 1);
            const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p); // easeOutExpo
            el.textContent = (target * eased).toFixed(decimals);
            if (p < 1) frame = requestAnimationFrame(tick);
          };
          frame = requestAnimationFrame(tick);
        }
      },
      { threshold: 0.4 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return <span ref={ref}>{value}</span>;
}

export default function Stats() {
  return (
    <Stagger
      className={styles.section}
      stagger={0.09}
      amount={0.3}
      as="div"
    >
      {stats.map((stat) => (
        <StaggerItem key={stat.label} className={styles.block}>
          <p className={styles.num}>
            <CountUp value={stat.value} />
            <span className={styles.suffix}>{stat.suffix}</span>
          </p>
          <p className={styles.label}>{stat.label}</p>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
