import InteractiveCards from "./InteractiveCards";
import Reveal from "./motion/Reveal";
import { partners, type Partner } from "@/lib/site-data";
import styles from "./Partners.module.css";

function PartnerCard({ partner }: { partner: Partner }) {
  return (
    <article className={styles.card} data-card>
      <div className={styles.top}>
        <span className={`${styles.avatar} ${styles[`avatar${partner.avatar}`]}`} aria-hidden="true">
          {partner.initials}
        </span>
        <span className={`${styles.platform} ${styles[partner.platform]}`}>
          <span className={styles.platformDot} aria-hidden="true" />
          {partner.platform === "youtube" ? "YouTube" : "Twitch"}
        </span>
      </div>
      <h3 className={styles.name}>{partner.name}</h3>
      <p className={styles.niche}>{partner.niche}</p>
      <dl className={styles.stats}>
        {partner.stats.map((stat) => (
          <div key={stat.label} className={styles.stat}>
            <dt className={styles.statLbl}>{stat.label}</dt>
            <dd className={styles.statVal}>{stat.value}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

export default function Partners() {
  return (
    <section className={`${styles.section} band`} id="partners">
      <div className={styles.header}>
        <div>
          <Reveal direction="left">
            <p className="section-tag">Our Network</p>
          </Reveal>
          <Reveal delay={0.08}>
            <h2>Marketing Partners</h2>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="section-desc" style={{ marginBottom: 0 }}>
              Trusted creators and channels we work with to put your brand in front of millions of
              real gamers.
            </p>
          </Reveal>
        </div>
        <p className={styles.count}>{partners.length} Active Partners &amp; Growing</p>
      </div>

      <InteractiveCards className={styles.scrollWrap}>
        <div className={styles.track}>
          {/* Second pass is a visual clone for the seamless loop. */}
          {[0, 1].map((copy) => (
            <div key={copy} className={styles.group} aria-hidden={copy === 1 || undefined}>
              {partners.map((partner) => (
                <PartnerCard key={`${copy}-${partner.name}`} partner={partner} />
              ))}
            </div>
          ))}
        </div>
      </InteractiveCards>
    </section>
  );
}
