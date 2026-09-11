"use client";

import { MotionConfig } from "motion/react";

/**
 * `reducedMotion="user"` makes every motion component in the tree honour the
 * OS "reduce motion" setting automatically — transforms are dropped, opacity
 * fades are kept.
 */
export default function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </MotionConfig>
  );
}
