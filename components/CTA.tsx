import ActionLink from "./motion/ActionLink";
import Reveal from "./motion/Reveal";
import styles from "./CTA.module.css";

export default function CTA() {
  return (
    <section className={styles.section}>
      <Reveal direction="scale" className={styles.inner} amount={0.3}>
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
          <ActionLink href="#contact" arrow>
            Book a Free Strategy Call
          </ActionLink>
        </div>
      </Reveal>
    </section>
  );
}
