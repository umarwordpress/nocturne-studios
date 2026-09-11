"use client";

import { motion, type Variants } from "motion/react";

const container = (stagger: number, delay: number): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

const item: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

type StaggerProps = {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
  amount?: number;
  id?: string;
  as?: "div" | "ol" | "ul";
};

/** Parent that releases its `<StaggerItem>` children one after another. */
export function Stagger({
  children,
  className,
  stagger = 0.09,
  delay = 0,
  amount = 0.15,
  id,
  as = "div",
}: StaggerProps) {
  const Component = as === "ol" ? motion.ol : as === "ul" ? motion.ul : motion.div;

  return (
    <Component
      data-anim
      id={id}
      className={className}
      variants={container(stagger, delay)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount }}
    >
      {children}
    </Component>
  );
}

export function StaggerItem({
  children,
  className,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "li";
}) {
  const Component = as === "li" ? motion.li : motion.div;
  return (
    <Component data-anim className={className} variants={item}>
      {children}
    </Component>
  );
}
