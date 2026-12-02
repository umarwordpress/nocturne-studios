import Link from "next/link";
import AudienceTabs from "@/components/AudienceTabs";
import { Icon, type IconName } from "@/components/Icons";
import ProductPreview from "@/components/ProductPreview";
import { CtaBand, FaqList, MeasurementExample, Steps } from "@/components/Sections";
import { capabilities, goodToKnow, links } from "@/lib/site";
import styles from "./page.module.css";

const capabilityIcons: IconName[] = ["campaign", "link", "chart", "wallet"];

export default function Home() {
  return (
    <>
      <section className={`dots ${styles.hero}`}>
        <div className="container">
          <h1 className={`display ${styles.heroTitle}`}>Nocturne Media</h1>
          <p className={styles.tagline}>
            Creator campaigns, <span className="dim">paid on measured views.</span>
          </p>
          <p className={styles.heroBody}>
            Brands set the brief and the budget. Creators post and submit their videos.
            <br className={styles.br} /> Views come from official platform APIs, and every earning
            is reviewed before payout.
          </p>
          <div className={`btn-row ${styles.heroCtas}`}>
            <a href={links.registerCreator} className="btn btn-primary">
              Join as a creator
            </a>
            <a href={links.registerBrand} className="btn btn-secondary">
              Launch a campaign
            </a>
          </div>
        </div>
        <div className={`container ${styles.heroPreview}`}>
          <ProductPreview />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head center">
            <h2 className="h2">Good to know.</h2>
          </div>
          <ul className={styles.facts}>
            {goodToKnow.map((g) => (
              <li key={g.lead}>
                <Icon name={g.icon} />
                <p>
                  <strong>{g.lead}</strong> <span className="dim">{g.rest}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" id="how-it-works">
        <div className="container">
          <div className="section-head">
            <h2 className="h2">
              How it works. <span className="dim">From brief to payout in four steps.</span>
            </h2>
          </div>
          <Steps />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head center">
            <h2 className="h2">The highlights.</h2>
          </div>
          <AudienceTabs />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2 className="h2">
              One workspace. <span className="dim">Campaigns, tracking and payouts.</span>
            </h2>
            <p className="lede">
              Creators, brands and our review team work from the same records, so a view counted in
              a creator&apos;s dashboard is the same view billed to the brand.
            </p>
          </div>
          <ul className={styles.capabilities}>
            {capabilities.map((f, i) => (
              <li key={f.title} className="card">
                <span className={styles.iconTile}>
                  <Icon name={capabilityIcons[i]} />
                </span>
                <h3>{f.title}</h3>
                <p>{f.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" id="transparency">
        <div className={`container ${styles.trust}`}>
          <div>
            <h2 className="h2">
              How views become earnings. <span className="dim">No guesswork.</span>
            </h2>
            <p className="lede">
              A video&apos;s total view count doesn&apos;t prove when those views happened. So we
              store a reading on every sync, measure from a baseline and only count what the
              campaign says is eligible.
            </p>
            <Link href="/how-it-works" className={`btn btn-secondary ${styles.trustLink}`}>
              See the full process
            </Link>
          </div>
          <MeasurementExample />
        </div>
      </section>

      <section className="section" id="faq">
        <div className="container">
          <div className="section-head center">
            <h2 className="h2">Questions, answered.</h2>
            <p className="lede">
              Something else? <Link href="/contact" className="text-link">Contact us</Link>.
            </p>
          </div>
          <FaqList />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
