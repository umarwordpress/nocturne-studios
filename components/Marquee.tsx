import { marqueeItems } from "@/lib/site-data";
import styles from "./Marquee.module.css";

export default function Marquee() {
  return (
    <div className={styles.section}>
      {/* The list is rendered twice so the -50% keyframe loops seamlessly.
          The clone is hidden from assistive tech. */}
      <div className={styles.track}>
        {[0, 1].map((copy) => (
          <div key={copy} style={{ display: "flex" }} aria-hidden={copy === 1 || undefined}>
            {marqueeItems.map((item) => (
              <span key={`${copy}-${item}`} className={styles.item}>
                <span className={styles.dot} aria-hidden="true" />
                {item}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
