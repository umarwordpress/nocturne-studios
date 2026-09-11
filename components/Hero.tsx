import ActionLink from "./motion/ActionLink";
import AnimatedText from "./motion/AnimatedText";
import HeroBackdrop from "./HeroBackdrop";
import HeroIntro from "./HeroIntro";
import styles from "./Hero.module.css";

export default function Hero() {
  return (
    <section className={styles.hero}>
      <HeroBackdrop />

      <div className={styles.inner}>
        <HeroIntro delay={0.05}>
          <p className={styles.tag}>Gaming Marketing Agency</p>
        </HeroIntro>

        <h1 className={styles.title}>
          <AnimatedText text="Level Up" delay={0.15} />
          <span className={`${styles.line} gradient-text`}>Your Reach</span>
        </h1>

        <HeroIntro delay={0.75}>
          <p className={styles.sub}>
            <strong>Nocturne Studios</strong> helps gamers, streamers, and studios grow their
            audience with performance-led marketing built for the modern gaming landscape.
          </p>
        </HeroIntro>

        <HeroIntro delay={0.9}>
          <div className={styles.buttons}>
            <ActionLink href="#contact" arrow>
              Start Your Campaign
            </ActionLink>
            <ActionLink href="#services" variant="secondary">
              See What We Do
            </ActionLink>
          </div>
        </HeroIntro>
      </div>

      <div className={styles.scrollHint} aria-hidden="true">
        <span>Scroll</span>
        <span className={styles.scrollLine} />
      </div>
    </section>
  );
}
