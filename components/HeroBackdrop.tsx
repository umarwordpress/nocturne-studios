"use client";

import { useEffect, useRef } from "react";
import { useMediaQuery } from "@/lib/use-media-query";
import styles from "./HeroBackdrop.module.css";

/**
 * Decorative hero layers: gradient wash, drifting grid, floating orbs and a
 * slow scanline. The grid and glow also parallax as the page scrolls.
 */
export default function HeroBackdrop() {
  const glowRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");

  useEffect(() => {
    if (reduced) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      // Only worth running while the hero is still on screen.
      if (y > window.innerHeight) return;
      if (glowRef.current) glowRef.current.style.transform = `translate3d(0, ${y * 0.25}px, 0)`;
      if (gridRef.current) gridRef.current.style.transform = `translate3d(0, ${y * 0.12}px, 0)`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
    };
  }, [reduced]);

  return (
    <div aria-hidden="true">
      <div ref={glowRef} className={`${styles.layer} ${styles.glow}`} />
      <div ref={gridRef} className={`${styles.layer} ${styles.grid}`} />
      <div className={styles.layer}>
        <span className={`${styles.orb} ${styles.orb1}`} />
        <span className={`${styles.orb} ${styles.orb2}`} />
        <span className={`${styles.orb} ${styles.orb3}`} />
        <span className={styles.scan} />
      </div>
    </div>
  );
}
