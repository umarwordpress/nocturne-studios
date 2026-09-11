"use client";

import { useMediaQuery } from "@/lib/use-media-query";
import styles from "./ThankYou.module.css";

// Fixed, not random — a random layout would differ between the server render
// and hydration.
const PIECES = [
  { left: 6, dx: 40, spin: 520, delay: 0.1, color: "#7c3aff", w: 7, h: 12 },
  { left: 14, dx: -30, spin: -410, delay: 0.45, color: "#ff3a6e", w: 6, h: 10 },
  { left: 22, dx: 55, spin: 640, delay: 0.0, color: "#00f5c8", w: 8, h: 8 },
  { left: 31, dx: -18, spin: 380, delay: 0.7, color: "#ff8a3a", w: 5, h: 13 },
  { left: 39, dx: 26, spin: -560, delay: 0.25, color: "#9b59ff", w: 7, h: 7 },
  { left: 47, dx: -46, spin: 700, delay: 0.55, color: "#00f5c8", w: 6, h: 12 },
  { left: 55, dx: 18, spin: -330, delay: 0.15, color: "#ff3a6e", w: 8, h: 9 },
  { left: 63, dx: -52, spin: 480, delay: 0.62, color: "#7c3aff", w: 6, h: 11 },
  { left: 71, dx: 34, spin: -620, delay: 0.32, color: "#ffcc00", w: 7, h: 7 },
  { left: 79, dx: -24, spin: 540, delay: 0.05, color: "#00f5c8", w: 5, h: 12 },
  { left: 87, dx: 44, spin: -450, delay: 0.5, color: "#ff3a6e", w: 7, h: 10 },
  { left: 94, dx: -36, spin: 600, delay: 0.22, color: "#9b59ff", w: 6, h: 9 },
];

/** One-shot confetti burst. Skipped entirely when reduced motion is requested. */
export default function Confetti() {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  if (reduced) return null;

  return (
    <div className={styles.confetti} aria-hidden="true">
      {PIECES.map((p, i) => (
        <span
          key={i}
          className={styles.piece}
          style={{
            left: `${p.left}%`,
            width: p.w,
            height: p.h,
            background: p.color,
            animationDelay: `${p.delay}s`,
            ["--dx" as string]: `${p.dx}px`,
            ["--spin" as string]: `${p.spin}deg`,
          }}
        />
      ))}
    </div>
  );
}
