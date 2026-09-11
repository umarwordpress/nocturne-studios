"use client";

import Link from "next/link";
import { motion } from "motion/react";
import styles from "./ActionLink.module.css";

// Internal routes go through next/link for client-side navigation; in-page
// hashes stay plain anchors.
const MotionLink = motion.create(Link);

type Props = {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary";
  /** Appends an arrow that slides on hover. */
  arrow?: boolean;
  /** Full width on small screens. */
  block?: boolean;
};

/**
 * The one button style used across the site: a small lift and a brighter glow
 * on hover, a slight press on tap. Nothing follows the cursor.
 */
export default function ActionLink({
  href,
  children,
  variant = "primary",
  arrow = false,
  block = true,
}: Props) {
  const isPrimary = variant === "primary";
  const internal = href.startsWith("/") && !href.startsWith("//");
  const Component = internal ? MotionLink : motion.a;

  return (
    <Component
      href={href}
      className={`${styles.base} ${styles[variant]} ${block ? styles.block : ""}`}
      initial="rest"
      whileHover="hover"
      whileTap={{ scale: 0.975 }}
      animate="rest"
      transition={{ type: "spring", stiffness: 400, damping: 28 }}
      variants={{
        rest: {
          y: 0,
          boxShadow: isPrimary
            ? "0 6px 24px rgba(124, 58, 255, 0.28)"
            : "0 0 0 rgba(0, 0, 0, 0)",
          borderColor: isPrimary ? "rgba(0,0,0,0)" : "rgba(255,255,255,0.12)",
        },
        hover: {
          y: -3,
          boxShadow: isPrimary
            ? "0 12px 36px rgba(124, 58, 255, 0.45)"
            : "0 10px 28px rgba(0, 0, 0, 0.35)",
          borderColor: isPrimary ? "rgba(0,0,0,0)" : "rgba(167,139,250,0.5)",
        },
      }}
    >
      {children}
      {arrow && (
        <motion.span
          className={styles.arrow}
          aria-hidden="true"
          variants={{ rest: { x: 0 }, hover: { x: 5 } }}
        >
          →
        </motion.span>
      )}
    </Component>
  );
}
