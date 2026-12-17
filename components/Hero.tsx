"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import ProductPreview from "./ProductPreview";
import { EASE } from "./motion/Motion";
import { links } from "@/lib/site";
import styles from "./Hero.module.css";

const lead = ["Creator", "campaigns,"];
const tail = ["paid", "on", "measured", "views."];

const proof = ["Views from official platform APIs", "Rules written before anyone joins", "Every earning reviewed before payout"];

const word = {
  hidden: { opacity: 0, y: "0.5em", filter: "blur(8px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7, ease: EASE } },
};

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: EASE },
});

export default function Hero() {
  const previewRef = useRef<HTMLDivElement>(null);
  // The preview tilts back and flattens as it scrolls into place.
  const { scrollYProgress } = useScroll({ target: previewRef, offset: ["start end", "start 30%"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [18, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);

  return (
    <section className={styles.hero}>
      <div className={styles.backdrop} aria-hidden="true">
        <span className={styles.orbA} />
        <span className={styles.orbB} />
        <span className={styles.grid} />
      </div>

      <div className={`container ${styles.inner}`}>
        <motion.p data-anim className={styles.pill} {...fadeUp(0)}>
          <span className={styles.liveDot} />
          Now running YouTube campaigns
        </motion.p>

        <motion.h1
          data-anim
          className={`display ${styles.title}`}
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } } }}
        >
          {lead.map((w) => (
            <motion.span key={w} variants={word} className={styles.word}>
              {w}{" "}
            </motion.span>
          ))}
          <br className={styles.br} />
          {tail.map((w) => (
            <motion.span key={w} variants={word} className={`${styles.word} ${styles.accent}`}>
              {w}{" "}
            </motion.span>
          ))}
        </motion.h1>

        <motion.p data-anim className={styles.body} {...fadeUp(0.55)}>
          Nocturne Media connects brands with creators. Brands publish a brief with a budget and a
          rate per 1,000 views. Creators post, submit the link, and earn on views we read from the
          platform itself, with every amount reviewed before it can be withdrawn.
        </motion.p>

        <motion.div data-anim className={`btn-row ${styles.ctas}`} {...fadeUp(0.7)}>
          <motion.a href={links.registerCreator} className="btn btn-primary" whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
            Join as a creator <span aria-hidden="true">→</span>
          </motion.a>
          <motion.a href={links.registerBrand} className="btn btn-secondary" whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
            Launch a campaign
          </motion.a>
        </motion.div>

        <motion.ul data-anim className={styles.proof} {...fadeUp(0.85)}>
          {proof.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </motion.ul>
      </div>

      <div className={`container ${styles.previewWrap}`} ref={previewRef}>
        <motion.div
          data-anim
          className={styles.preview}
          style={{ rotateX, scale }}
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5, ease: EASE }}
        >
          <ProductPreview />
        </motion.div>
      </div>
    </section>
  );
}
