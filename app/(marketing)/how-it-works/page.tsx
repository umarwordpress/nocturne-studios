import type { Metadata } from "next";
import { CtaBand, FaqList, MeasurementExample, PageIntro, SectionHead, Steps } from "@/components/Sections";
import { faqs, links } from "@/lib/site";
import { Reveal } from "@/components/motion/Motion";
import styles from "../subpage.module.css";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "How Nocturne Media campaigns run: brand briefs, creator submissions, view measurement through official APIs, earning review and payouts.",
  alternates: { canonical: "/how-it-works" },
};

const lifecycle = [
  ["Draft", "The brand is still writing the brief."],
  ["Pending approval", "Our team checks the brief, budget and content rules."],
  ["Scheduled", "Approved and waiting for its start date."],
  ["Active", "Creators can join and submit videos."],
  ["Paused", "Temporarily stopped by the brand or our team."],
  ["Expired", "The deadline has passed. No new joins or submissions."],
  ["Completed", "Final metrics are reconciled and earnings settled."],
];

export default function HowItWorksPage() {
  return (
    <>
      <PageIntro
        eyebrow="The process"
        title="How it works."
        dim="A campaign, start to finish."
        lede="Every campaign follows the same path, and both sides can see where it stands at each step."
      >
        <a href={links.registerCreator} className="btn btn-primary">
          Join as a creator
        </a>
        <a href={links.registerBrand} className="btn btn-secondary">
          Launch a campaign
        </a>
      </PageIntro>

      <section className="section">
        <div className="container">
          <SectionHead
            eyebrow="Four stages"
            title="Brief, post, measure, pay."
            lede="Each stage has an owner and a status. Nothing moves to the next stage without the checks the previous one requires."
          />
          <Steps />
        </div>
      </section>

      <section className="section">
        <Reveal className={`container ${styles.twoCol}`}>
          <div>
            <p className="eyebrow">Campaign status</p>
            <h2 className="h2">Clear dates, clear states.</h2>
            <p className="lede">
              Each campaign shows its exact start and expiry date, time and timezone. When a
              campaign expires, its records and metric history are kept, never deleted.
            </p>
          </div>
          <dl className={styles.defs}>
            {lifecycle.map(([term, def]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{def}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      <section className="section">
        <Reveal className={`container ${styles.twoCol}`}>
          <div>
            <p className="eyebrow">Measurement</p>
            <h2 className="h2">We count the change, not the total.</h2>
            <p className="lede">
              We store a timestamped reading of each video&apos;s views, then calculate earnings
              from the difference between readings. If a platform corrects a count downwards, the
              calculation follows it.
            </p>
          </div>
          <MeasurementExample />
        </Reveal>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="FAQ" title="Questions about the process." />
          <FaqList items={faqs.slice(1, 5)} />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
