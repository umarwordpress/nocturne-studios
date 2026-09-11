"use client";

import Link from "next/link";
import { motion } from "motion/react";
import ActionLink from "@/components/motion/ActionLink";
import AnimatedText from "@/components/motion/AnimatedText";
import { useSessionValue } from "@/lib/use-session-value";
import Confetti from "./Confetti";
import styles from "./ThankYou.module.css";

const NEXT_STEPS = [
  {
    num: "Step 01",
    title: "We read it properly",
    desc: "A strategist — not a bot — goes through your brief and digs into your game, audience, and competitors.",
  },
  {
    num: "Step 02",
    title: "You get a plan",
    desc: "Within 48 hours we send back channel picks, a creator shortlist, and a budget breakdown.",
  },
  {
    num: "Step 03",
    title: "We jump on a call",
    desc: "Thirty minutes to pressure-test the plan together. No pitch deck, no pressure.",
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: EASE },
});

export default function ThankYouContent() {
  // Written by the contact form just before it redirects here — sessionStorage
  // rather than a query param, so the name never ends up in a shared URL. It
  // clears itself when the tab closes.
  const name = useSessionValue("nocturne:firstName");

  return (
    <div className={styles.page}>
      <div className={styles.backdrop} aria-hidden="true" />
      <div className={styles.gridLayer} aria-hidden="true" />
      <Confetti />

      <header className={styles.header}>
        <Link href="/" className={styles.logo}>
          <span className={styles.logoIcon}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          </span>
          Nocturne Studios
        </Link>
      </header>

      <main className={styles.main}>
        <motion.div
          data-anim
          className={styles.badge}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 16 }}
        >
          <span className={styles.badgeRing} />
          <span className={styles.pulse} />
          <span className={`${styles.pulse} ${styles.pulse2}`} />
          <svg className={styles.check} viewBox="0 0 24 24" aria-hidden="true">
            <motion.path
              d="M4.5 12.5 10 18 19.5 6.5"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.55, delay: 0.35, ease: EASE }}
            />
          </svg>
        </motion.div>

        <motion.p data-anim className={`section-tag ${styles.tag}`} {...fadeUp(0.3)}>
          Message Received
        </motion.p>

        <h1 className={styles.title}>
          <AnimatedText text="You're In" delay={0.5} stagger={0.045} />
        </h1>

        <motion.p data-anim className={styles.lead} {...fadeUp(0.95)}>
          {name ? (
            <>
              Thanks, <strong>{name}</strong> — your brief landed with us.
            </>
          ) : (
            <>Thanks — your brief landed with us.</>
          )}{" "}
          We&apos;ve started reading, and you&apos;ll hear back with a custom strategy soon.
        </motion.p>

        <motion.p data-anim className={styles.reply} {...fadeUp(1.05)}>
          <span className={styles.replyDot} aria-hidden="true" />
          Typical reply time: under 48 hours
        </motion.p>

        <motion.ol
          data-anim
          className={styles.steps}
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.12, delayChildren: 1.15 } } }}
        >
          {NEXT_STEPS.map((step, i) => (
            <motion.li
              data-anim
              key={step.num}
              className={styles.step}
              variants={{
                hidden: { opacity: 0, y: 24 },
                show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
              }}
            >
              <span className={styles.stepNum}>{step.num}</span>
              <h2 className={styles.stepTitle}>{step.title}</h2>
              <p className={styles.stepDesc}>{step.desc}</p>
              <motion.span
                className={styles.stepBar}
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1, delay: 1.5 + i * 0.25, ease: EASE }}
              />
            </motion.li>
          ))}
        </motion.ol>

        <motion.div data-anim className={styles.actions} {...fadeUp(1.55)}>
          <ActionLink href="/" arrow>
            Back to Home
          </ActionLink>
          <ActionLink href="/#partners" variant="secondary">
            Meet Our Partners
          </ActionLink>
        </motion.div>
      </main>
    </div>
  );
}
