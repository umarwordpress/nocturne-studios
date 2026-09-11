import { processSteps } from "@/lib/site-data";
import styles from "./Process.module.css";

export default function Process() {
  return (
    <section className={`${styles.section} band`} id="process">
      <div className={styles.inner}>
        <p className="section-tag">How We Work</p>
        <h2>Our Process</h2>
        <p className="section-desc">
          Strategy-first. Execution-obsessed. We move fast without breaking things that matter —
          your brand and your audience.
        </p>

        <ol className={styles.steps}>
          {processSteps.map((step, i) => (
            <li key={step.num} className={`${styles.step} reveal reveal-delay-${i}`}>
              <span className={styles.num} aria-hidden="true">
                {step.num}
              </span>
              <h3 className={styles.title}>{step.title}</h3>
              <p className={styles.desc}>{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
