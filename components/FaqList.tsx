"use client";

import { useId, useState } from "react";
import { motion } from "motion/react";
import { Reveal } from "./motion/Motion";
import { faqs, type Faq } from "@/lib/site";
import styles from "./Sections.module.css";

export default function FaqList({ items = faqs }: { items?: Faq[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const id = useId();

  return (
    <Reveal className={styles.faq}>
      {items.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q} className={styles.faqItem}>
            <h3>
              <button
                type="button"
                id={`${id}-q${i}`}
                aria-expanded={isOpen}
                aria-controls={`${id}-a${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
              >
                {f.q}
                <motion.span className={styles.faqIcon} animate={{ rotate: isOpen ? 45 : 0 }} aria-hidden="true">
                  +
                </motion.span>
              </button>
            </h3>
            {/* Answers stay in the DOM (for search engines); closed ones are inert and collapsed. */}
            <motion.div
              id={`${id}-a${i}`}
              role="region"
              aria-labelledby={`${id}-q${i}`}
              className={styles.faqAnswer}
              initial={false}
              animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
              transition={{ duration: 0.35 }}
              inert={!isOpen}
            >
              <p>{f.a}</p>
            </motion.div>
          </div>
        );
      })}
    </Reveal>
  );
}
