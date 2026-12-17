import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, PageIntro, SectionHead } from "@/components/Sections";
import { brandFeatures, links } from "@/lib/site";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Motion";
import styles from "../subpage.module.css";

export const metadata: Metadata = {
  title: "For brands",
  description:
    "Launch performance-based creator campaigns with a fixed budget, clear content rules and reporting built on official platform metrics.",
  alternates: { canonical: "/brands" },
};

const briefFields = [
  "Campaign title, objective and product details",
  "Promotional video or creative assets",
  "Content guidelines, required wording and prohibited content",
  "Eligible platforms and, optionally, countries or audience",
  "Start date and expiry date",
  "Total budget, reward rate and earning caps",
  "Submission requirements",
];

const reportMetrics = [
  ["Participants", "Creators who joined, and those approved."],
  ["Submitted videos", "Every submission with its review status and any rejection reason."],
  ["Reported views", "Totals as returned by the platform API."],
  ["Eligible views", "Views that meet your campaign's rules."],
  ["Spend", "Estimated and approved spend, shown separately."],
  ["Remaining budget", "What is left before the campaign stops accruing."],
];

export default function BrandsPage() {
  return (
    <>
      <PageIntro
        eyebrow="For brands"
        title="For brands."
        dim="Pay for measured views."
        lede="Write one brief, set a budget and a rate, and let creators who fit your campaign take it from there. You see the same numbers they do."
      >
        <a href={links.registerBrand} className="btn btn-primary">
          Create a brand account
        </a>
        <Link href="/contact" className="btn btn-secondary">
          Talk to us first
        </Link>
      </PageIntro>

      <section className="section">
        <div className="container">
                    <SectionHead
            eyebrow="What you get"
            title="Creator reach, on terms you set."
            lede="You decide the budget, the rate and the rules. We handle measurement, review and payouts, and show you the same numbers creators see."
          />
          <Stagger className="feature-grid">
            {brandFeatures.map((f) => (
              <StaggerItem key={f.title} lift>
                <h3>{f.title}</h3>
                <p>{f.body}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="section">
        <Reveal className={`container ${styles.twoCol}`}>
          <div>
            <p className="eyebrow">The brief</p>
            <h2 className="h2">Everything a creator needs, before they join.</h2>
            <p className="lede">
              Campaigns are reviewed by our team before they go live. You choose the duration within
              the limits we publish, from a few days upwards.
            </p>
          </div>
          <ul className={styles.checklist}>
            {briefFields.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section className="section">
        <Reveal className={`container ${styles.twoCol}`}>
          <div>
            <p className="eyebrow">Reporting</p>
            <h2 className="h2">Spend you can trace to a view.</h2>
            <p className="lede">
              Reports are built from the same timestamped snapshots that drive creator earnings.
              Invalid traffic is removed before spend is approved.
            </p>
          </div>
          <dl className={styles.defs}>
            {reportMetrics.map(([term, def]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{def}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      <CtaBand title="Plan your first campaign" />
    </>
  );
}
