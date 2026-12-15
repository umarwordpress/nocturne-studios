"use client";

import { MotionConfig, motion, type Variants } from "motion/react";

// Shared easing: fast start, soft landing.
export const EASE = [0.22, 1, 0.36, 1] as const;

/** reducedMotion="user" drops transforms for visitors who ask the OS for less motion. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.6, ease: EASE }}>
      {children}
    </MotionConfig>
  );
}

const reveal: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

/** Fades its content up once, the first time it scrolls into view. */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      data-anim
      className={className}
      variants={reveal}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  );
}

/** A list whose <StaggerItem> children enter one after another. */
export function Stagger({
  children,
  className,
  as = "ul",
  gap = 0.08,
}: {
  children: React.ReactNode;
  className?: string;
  as?: "ul" | "ol" | "div";
  gap?: number;
}) {
  const Tag = as === "ol" ? motion.ol : as === "div" ? motion.div : motion.ul;
  return (
    <Tag
      data-anim
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.15 }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap } } }}
    >
      {children}
    </Tag>
  );
}

export function StaggerItem({
  children,
  className,
  as = "li",
  lift = false,
}: {
  children: React.ReactNode;
  className?: string;
  as?: "li" | "div";
  /** Rise slightly on hover, for cards. */
  lift?: boolean;
}) {
  const Tag = as === "div" ? motion.div : motion.li;
  return (
    <Tag
      data-anim
      className={className}
      variants={reveal}
      whileHover={lift ? { y: -6, transition: { duration: 0.25 } } : undefined}
    >
      {children}
    </Tag>
  );
}
