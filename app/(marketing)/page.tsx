import Link from "next/link";
import AudienceTabs from "@/components/AudienceTabs";
import Hero from "@/components/Hero";
import { Icon, type IconName } from "@/components/Icons";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Motion";
import { CtaBand, FaqList, MeasurementExample, SectionHead, Steps } from "@/components/Sections";
import { capabilities, goodToKnow } from "@/lib/site";
import styles from "./page.module.css";

const capabilityIcons: IconName[] = ["campaign", "link", "chart", "wallet"];

export default function Home() {
  return (
    <>
      <Hero />

      <section className="section">
        <div className="container">
          <SectionHead
            center
            eyebrow="Why Nocturne Media"
            title="Creator marketing,"
            dim="without the screenshots."
            lede="Most creator deals still run on screenshots, spreadsheets and trust. We replace them with numbers both sides can check, and rules agreed before any money moves."
          />
          <Stagger className={styles.facts}>
            {goodToKnow.map((g) => (
              <StaggerItem key={g.lead} className="card" lift>
                <span className={styles.iconTile}>
                  <Icon name={g.icon} />
                </span>
                <h3>{g.lead}</h3>
                <p>{g.rest}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className={`section ${styles.band}`} id="how-it-works">
        <div className="container">
          <SectionHead
            eyebrow="How it works"
            title="From brief to payout."
            dim="Four steps, visible to both sides."
            lede="A campaign moves through the same four stages every time. Brands and creators see the same status, the same numbers and the same history at each one."
          />
          <Steps />
          <Reveal className={styles.more}>
            <Link href="/how-it-works" className="text-link">
              Read the full process →
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead
            center
            eyebrow="Who it's for"
            title="Built for both sides of the deal."
            lede="Creators get campaigns with the rules written down. Brands get spend they can trace to a measured view. Pick a side to see what you get."
          />
          <AudienceTabs />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead
            eyebrow="The platform"
            title="One workspace."
            dim="Campaigns, tracking and payouts."
            lede="Creators, brands and our review team work from the same records, so a view counted in a creator's dashboard is the same view billed to the brand."
          />
          <Stagger className={styles.bento}>
            {capabilities.map((f, i) => (
              <StaggerItem key={f.title} className={`card ${styles.bentoCard}`} lift>
                <span className={styles.iconTile}>
                  <Icon name={capabilityIcons[i]} />
                </span>
                <h3>{f.title}</h3>
                <p>{f.body}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className={`section ${styles.band}`} id="transparency">
        <div className={`container ${styles.trust}`}>
          <SectionHead
            eyebrow="Transparency"
            title="How views become earnings."
            dim="No guesswork."
            lede="A video's total view count doesn't prove when those views happened. So we store a reading on every sync, measure from a baseline and only count what the campaign says is eligible."
          >
            <Link href="/how-it-works" className={`btn btn-secondary ${styles.trustLink}`}>
              See the full process
            </Link>
          </SectionHead>
          <MeasurementExample />
        </div>
      </section>

      <section className="section" id="faq">
        <div className="container">
          <SectionHead
            center
            eyebrow="FAQ"
            title="Questions, answered."
            lede={
              <>
                Something else? <Link href="/contact" className="text-link">Contact us</Link> and
                we&apos;ll reply by email.
              </>
            }
          />
          <FaqList />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
