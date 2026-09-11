import InteractiveCards from "./InteractiveCards";
import Reveal from "./motion/Reveal";
import { Stagger, StaggerItem } from "./motion/Stagger";
import { serviceIcons } from "./ServiceIcons";
import { services } from "@/lib/site-data";
import styles from "./Services.module.css";

export default function Services() {
  return (
    <section className="section" id="services">
      <Reveal direction="left">
        <p className="section-tag">What We Do</p>
      </Reveal>
      <Reveal delay={0.08}>
        <h2>
          Services Built
          <br />
          for Gamers
        </h2>
      </Reveal>
      <Reveal delay={0.16}>
        <p className="section-desc">
          Every service is crafted specifically for the gaming ecosystem — no generic marketing
          fluff, just strategies that work in the real gaming world.
        </p>
      </Reveal>

      <InteractiveCards tilt maxTilt={4}>
        <Stagger className={styles.grid} stagger={0.1}>
          {services.map((service) => {
            const Icon = serviceIcons[service.slug as keyof typeof serviceIcons];
            return (
              <StaggerItem key={service.slug}>
                <a
                  href="#contact"
                  data-card
                  className={`${styles.card} ${styles[`accent${service.accent}`]}`}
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
              </StaggerItem>
            );
          })}
        </Stagger>
      </InteractiveCards>
    </section>
  );
}
