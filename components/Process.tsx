import ProcessLine from "./ProcessLine";
import Reveal from "./motion/Reveal";
import { Stagger, StaggerItem } from "./motion/Stagger";
import { processSteps } from "@/lib/site-data";
import styles from "./Process.module.css";

export default function Process() {
  return (
    <section className={`${styles.section} band`} id="process">
      <div className={styles.inner}>
        <Reveal direction="left">
          <p className="section-tag">How We Work</p>
        </Reveal>
        <Reveal delay={0.08}>
          <h2>Our Process</h2>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="section-desc">
            Strategy-first. Execution-obsessed. We move fast without breaking things that matter —
            your brand and your audience.
          </p>
        </Reveal>

        <div className={styles.stepsWrap}>
          <ProcessLine />
          <Stagger className={styles.steps} stagger={0.12} as="ol">
            {processSteps.map((step) => (
              <StaggerItem key={step.num} as="li" className={styles.step}>
                <span className={styles.num} aria-hidden="true">
                  {step.num}
                </span>
                <h3 className={styles.title}>{step.title}</h3>
                <p className={styles.desc}>{step.description}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  );
}
