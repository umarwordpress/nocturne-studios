import type { Metadata } from "next";
import ProductPreview from "@/components/ProductPreview";
import { CtaBand, PageIntro } from "@/components/Sections";
import { creatorFeatures, links } from "@/lib/site";
import styles from "../subpage.module.css";

export const metadata: Metadata = {
  title: "For creators",
  description:
    "Join brand campaigns, submit your videos and track eligible views and earnings. Withdraw approved balances in PKR or USD.",
  alternates: { canonical: "/creators" },
};

const walletStates = [
  ["Estimated", "Calculated from the latest metrics. Shown so you can follow progress; not withdrawable."],
  ["Pending", "Waiting for checks or review at the end of the campaign."],
  ["Available", "Approved and ready to withdraw once you pass the minimum threshold."],
  ["Adjusted", "Changed after review, for example because of invalid traffic. The reason is always shown."],
  ["Withdrawn", "Paid out to your verified payout method, with a reference."],
];

const requirements = [
  "An account on a supported platform, connected through its official sign-in. We never ask for your password.",
  "Content published on that account that follows the campaign brief.",
  "The link to your published video, submitted before the campaign deadline.",
  "Verified payout details before your first withdrawal.",
];

export default function CreatorsPage() {
  return (
    <>
      <PageIntro
        title="For creators."
        dim="Campaigns with the rules written down."
        lede="See the brand, the rate, the deadline and what counts before you join. Then track every video and every amount until it's paid."
      >
        <a href={links.registerCreator} className="btn btn-primary">
          Create a creator account
        </a>
      </PageIntro>

      <section className="section">
        <div className="container">
          <ul className="feature-grid">
            {creatorFeatures.map((f) => (
              <li key={f.title}>
                <h3>{f.title}</h3>
                <p>{f.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">Your workspace</p>
            <h2 className="h2">Every video, every amount, in one place.</h2>
          </div>
          <ProductPreview />
        </div>
      </section>

      <section className="section">
        <div className={`container ${styles.twoCol}`}>
          <div>
            <p className="eyebrow">Earnings</p>
            <h2 className="h2">Know exactly what you can withdraw.</h2>
            <p className="lede">
              Your wallet keeps each state separate, with the currency shown on every amount. If a
              currency conversion applies, you&apos;ll see the rate and when it was applied.
            </p>
          </div>
          <dl className={styles.defs}>
            {walletStates.map(([term, def]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{def}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section">
        <div className={`container ${styles.twoCol}`}>
          <div>
            <p className="eyebrow">Getting started</p>
            <h2 className="h2">What you&apos;ll need.</h2>
          </div>
          <ul className={styles.checklist}>
            {requirements.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand title="Find your first campaign" />
    </>
  );
}
