"use client";

import { useEffect, useRef } from "react";
import { useMediaQuery } from "@/lib/use-media-query";

type Props = {
  children: React.ReactNode;
  className?: string;
  /** Adds a subtle 3D tilt on top of the cursor spotlight. */
  tilt?: boolean;
  /** Max tilt in degrees. */
  maxTilt?: number;
};

/**
 * Wraps a group of cards and tracks the cursor across any child marked
 * `data-card`, exposing its position as `--mx` / `--my` (percentages) for a
 * spotlight gradient, and optionally `--rx` / `--ry` for a tilt.
 *
 * One delegated listener for the whole grid rather than one per card.
 */
export default function InteractiveCards({
  children,
  className,
  tilt = false,
  maxTilt = 5,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const fine = useMediaQuery("(hover: hover) and (pointer: fine)");
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const enabled = fine && !reduced;

  useEffect(() => {
    const root = ref.current;
    if (!root || !enabled) return;

    let frame = 0;
    let current: HTMLElement | null = null;

    const clear = (el: HTMLElement | null) => {
      if (!el) return;
      el.style.removeProperty("--mx");
      el.style.removeProperty("--my");
      el.style.removeProperty("--rx");
      el.style.removeProperty("--ry");
      el.removeAttribute("data-active");
    };

    const onMove = (e: PointerEvent) => {
      const card = (e.target as Element | null)?.closest<HTMLElement>("[data-card]") ?? null;

      if (card !== current) {
        clear(current);
        current = card;
        if (card) card.setAttribute("data-active", "");
      }
      if (!card) return;

      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        card.style.setProperty("--mx", `${(px * 100).toFixed(2)}%`);
        card.style.setProperty("--my", `${(py * 100).toFixed(2)}%`);
        if (tilt) {
          card.style.setProperty("--ry", `${((px - 0.5) * maxTilt * 2).toFixed(2)}deg`);
          card.style.setProperty("--rx", `${((0.5 - py) * maxTilt * 2).toFixed(2)}deg`);
        }
      });
    };

    const onLeave = () => {
      cancelAnimationFrame(frame);
      clear(current);
      current = null;
    };

    root.addEventListener("pointermove", onMove, { passive: true });
    root.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      onLeave();
    };
  }, [enabled, tilt, maxTilt]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
