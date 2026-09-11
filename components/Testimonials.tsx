import Reveal from "./motion/Reveal";
import { Stagger, StaggerItem } from "./motion/Stagger";
import { testimonials } from "@/lib/site-data";
import styles from "./Testimonials.module.css";

export default function Testimonials() {
  return (
    <section className={styles.section}>
      <div className={styles.inner}>
        <Reveal direction="left">
          <p className="section-tag">What Clients Say</p>
        </Reveal>
        <Reveal delay={0.08}>
          <h2>
            The Word
            <br />
            From Players
          </h2>
        </Reveal>

        <Stagger className={styles.grid} stagger={0.11}>
          {testimonials.map((t) => (
            <StaggerItem key={t.name}>
              <figure className={styles.card}>
                <div className={styles.stars} aria-label="Rated 5 out of 5">
                  <span aria-hidden="true">★★★★★</span>
                </div>
                <blockquote className={styles.quote}>&ldquo;{t.quote}&rdquo;</blockquote>
                <figcaption className={styles.author}>
                  <span
                    className={`${styles.avatar} ${styles[`avatar${t.avatar}`]}`}
                    aria-hidden="true"
                  >
                    {t.initials}
                  </span>
                  <span>
                    <span className={styles.name}>{t.name}</span>
                    <span className={styles.role}>{t.role}</span>
                  </span>
                </figcaption>
              </figure>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
