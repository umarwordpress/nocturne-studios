import styles from "./Hero.module.css";

export default function Hero() {
  return (
    <section className={styles.hero}>
      <div className={styles.bg} aria-hidden="true" />
      <div className={styles.grid} aria-hidden="true" />

      <div className={styles.inner}>
        <p className={styles.tag}>Gaming Marketing Agency</p>
        <h1 className={styles.title}>
          Level Up
          <span className="gradient-text">Your Reach</span>
        </h1>
        <p className={styles.sub}>
          <strong>Nocturne Studios</strong> helps gamers, streamers, and studios grow their
          audience with performance-led marketing built for the modern gaming landscape.
        </p>
        <div className={styles.buttons}>
          <a href="#contact" className="btn-primary">
            Start Your Campaign <span aria-hidden="true">→</span>
          </a>
          <a href="#services" className="btn-secondary">
            See What We Do
          </a>
        </div>
      </div>

      <div className={styles.scrollHint} aria-hidden="true">
        <span>Scroll</span>
        <span className={styles.scrollLine} />
      </div>
    </section>
  );
}
