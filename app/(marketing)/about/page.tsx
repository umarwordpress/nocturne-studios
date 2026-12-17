import type { Metadata } from "next";
import { CtaBand, PageIntro } from "@/components/Sections";
import { Reveal } from "@/components/motion/Motion";
import styles from "../subpage.module.css";

export const metadata: Metadata = {
  title: "About",
  description:
    "Nocturne Media is building a fair, measurable way for brands and creators to work together.",
  alternates: { canonical: "/about" },
};

const principles = [
  ["Measure, don't guess", "We use official platform APIs and store every reading. If we can't measure something reliably, we don't promise it."],
  ["Rules before money", "Rates, caps, cut-offs and eligibility are written into each brief before anyone joins."],
  ["Review before payout", "Earnings are checked for invalid traffic and rule breaks before they become withdrawable."],
  ["Keep a record", "Every adjustment, approval and withdrawal is logged with who made it, when and why."],
];

export default function AboutPage() {
  return (
    <>
      <PageIntro
        eyebrow="About Nocturne Media"
        title="About us."
        dim="A fairer way to pay for creator reach."
        lede="Creator campaigns often run on screenshots, spreadsheets and trust. Nocturne Media replaces that with shared, measured numbers that brands and creators can both check."
      />

      <section className="section">
        <Reveal className={`container ${styles.twoCol}`}>
          <div>
            <p className="eyebrow">What we believe</p>
            <h2 className="h2">Our working principles.</h2>
          </div>
          <dl className={styles.defs}>
            {principles.map(([term, def]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{def}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      <CtaBand />
    </>
  );
}
