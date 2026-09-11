import { clients } from "@/lib/site-data";
import styles from "./Clients.module.css";

export default function Clients() {
  return (
    <div className={styles.section}>
      <h2 className="sr-only">Brands we have worked with</h2>
      <div className={styles.track}>
        {[0, 1].map((copy) => (
          <div key={copy} style={{ display: "flex" }} aria-hidden={copy === 1 || undefined}>
            {clients.map((name) => (
              <span key={`${copy}-${name}`} style={{ display: "flex" }}>
                <span className={styles.logo}>{name}</span>
                <span className={styles.sep} aria-hidden="true">
                  ·
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
