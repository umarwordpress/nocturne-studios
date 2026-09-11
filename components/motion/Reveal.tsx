"use client";

import { motion, type Variants } from "motion/react";

type Direction = "up" | "down" | "left" | "right" | "scale" | "fade";

const OFFSET = 28;

const variants: Record<Direction, Variants> = {
  up: { hidden: { opacity: 0, y: OFFSET }, show: { opacity: 1, y: 0 } },
  down: { hidden: { opacity: 0, y: -OFFSET }, show: { opacity: 1, y: 0 } },
  left: { hidden: { opacity: 0, x: -OFFSET }, show: { opacity: 1, x: 0 } },
  right: { hidden: { opacity: 0, x: OFFSET }, show: { opacity: 1, x: 0 } },
  scale: { hidden: { opacity: 0, scale: 0.94 }, show: { opacity: 1, scale: 1 } },
  fade: { hidden: { opacity: 0 }, show: { opacity: 1 } },
};

type Props = {
  children: React.ReactNode;
  direction?: Direction;
  delay?: number;
  duration?: number;
  /** How much of the element must be visible before it animates, 0–1. */
  amount?: number;
  className?: string;
  id?: string;
};

/** Animates its children into view once, the first time they're scrolled to. */
export default function Reveal({
  children,
  direction = "up",
  delay = 0,
  duration = 0.6,
  amount = 0.2,
  className,
  id,
}: Props) {
  return (
    <motion.div
      data-anim
      id={id}
      className={className}
      variants={variants[direction]}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
