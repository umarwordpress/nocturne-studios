import styles from "./CTA.module.css";

export default function CTA() {
  return (
    <section className={styles.section}>
      <div className={styles.inner}>
        <p className={`section-tag ${styles.tag}`}>Ready to Grow?</p>
        <h2>
          Your Audience
          <br />
          <span className="gradient-text">Is Waiting</span>
        </h2>
        <p className={styles.desc}>
          Stop leaving views on the table. Let&apos;s build a marketing engine that turns your game
          or brand into a gaming phenomenon.
        </p>
        <div className={styles.buttons}>
          <a href="#contact" className="btn-primary">
            Book a Free Strategy Call <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
