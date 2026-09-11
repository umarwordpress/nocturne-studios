import { services } from "@/lib/site-data";
import { serviceIcons } from "./ServiceIcons";
import styles from "./Services.module.css";

export default function Services() {
  return (
    <section className="section" id="services">
      <p className="section-tag">What We Do</p>
      <h2>
        Services Built
        <br />
        for Gamers
      </h2>
      <p className="section-desc">
        Every service is crafted specifically for the gaming ecosystem — no generic marketing
        fluff, just strategies that work in the real gaming world.
      </p>

      <div className={styles.grid}>
        {services.map((service, i) => {
          const Icon = serviceIcons[service.slug as keyof typeof serviceIcons];
          return (
            <a
              key={service.slug}
              href="#contact"
              className={`${styles.card} ${styles[`accent${service.accent}`]} reveal reveal-delay-${i % 4}`}
            >
              <span className={styles.num} aria-hidden="true">
                {service.num}
              </span>
              <span className={styles.iconWrap}>
                <Icon />
              </span>
              <h3 className={styles.title}>{service.title}</h3>
              <p className={styles.desc}>{service.description}</p>
              <span className={styles.arrow}>
                Learn More <span aria-hidden="true">→</span>
              </span>
            </a>
          );
        })}
      </div>
    </section>
  );
}
