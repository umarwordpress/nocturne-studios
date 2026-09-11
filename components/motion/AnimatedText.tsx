"use client";

import { motion, type Variants } from "motion/react";

const container = (stagger: number, delay: number): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

const char: Variants = {
  hidden: { opacity: 0, y: "0.4em" },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

type Props = {
  text: string;
  delay?: number;
  stagger?: number;
  className?: string;
};

/**
 * Character-by-character entrance. The split spans are hidden from assistive
 * tech and the plain string is exposed alongside them, so it is still read as
 * one word.
 */
export default function AnimatedText({ text, delay = 0, stagger = 0.035, className }: Props) {
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <motion.span
        data-anim
        aria-hidden="true"
        style={{ display: "inline-block" }}
        variants={container(stagger, delay)}
        initial="hidden"
        animate="show"
      >
        {text.split(" ").map((word, w, words) => (
          <span key={`${word}-${w}`} style={{ display: "inline-block", whiteSpace: "nowrap" }}>
            {Array.from(word).map((c, i) => (
              <motion.span key={`${c}-${i}`} variants={char} style={{ display: "inline-block" }}>
                {c}
              </motion.span>
            ))}
            {w < words.length - 1 ? " " : null}
          </span>
        ))}
      </motion.span>
    </span>
  );
}
