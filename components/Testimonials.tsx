import { testimonials } from "@/lib/site-data";
import styles from "./Testimonials.module.css";

export default function Testimonials() {
  return (
    <section className={styles.section}>
      <div className={styles.inner}>
        <p className="section-tag">What Clients Say</p>
        <h2>
          The Word
          <br />
          From Players
        </h2>

        <div className={styles.grid}>
          {testimonials.map((t, i) => (
            <figure key={t.name} className={`${styles.card} reveal reveal-delay-${i}`}>
              <div className={styles.stars} aria-label="Rated 5 out of 5">
                <span aria-hidden="true">★★★★★</span>
              </div>
              <blockquote className={styles.quote}>&ldquo;{t.quote}&rdquo;</blockquote>
              <figcaption className={styles.author}>
                <span className={`${styles.avatar} ${styles[`avatar${t.avatar}`]}`} aria-hidden="true">
                  {t.initials}
                </span>
                <span>
                  <span className={styles.name}>{t.name}</span>
                  <span className={styles.role}>{t.role}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
