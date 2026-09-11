"use client";

import { motion } from "motion/react";
import styles from "./Process.module.css";

/** The gradient rail behind the step numbers, drawn left to right on scroll. */
export default function ProcessLine() {
  return (
    <motion.span
      className={styles.rail}
      aria-hidden="true"
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
    />
  );
}
