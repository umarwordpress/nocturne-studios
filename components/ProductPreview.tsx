import styles from "./ProductPreview.module.css";

// Illustrative creator workspace. Every brand, figure and date below is fictional
// and the frame is labelled Demo, as the product spec requires.
const wallet = [
  { label: "Estimated", value: "24.00", note: "Not withdrawable" },
  { label: "Pending review", value: "18.40", note: "Awaiting checks" },
  { label: "Available", value: "41.00", note: "Approved", tone: "available" },
  { label: "Withdrawn", value: "60.00", note: "All time" },
];

const videos = [
  { title: "Morning routine with Halden", platform: "YouTube", reported: "14,820", eligible: "12,000", amount: "24.00", status: "Estimated", sync: "12 min ago" },
  { title: "Three brews, one grinder", platform: "YouTube", reported: "9,310", eligible: "9,200", amount: "18.40", status: "Pending", sync: "38 min ago" },
];

export default function ProductPreview({ compact = false }: { compact?: boolean }) {
  return (
    <figure className={`${styles.frame} ${compact ? styles.compact : ""}`}>
      <div className={styles.chrome} aria-hidden="true">
        <span />
        <span />
        <span />
        <p>app.nocturnemedia.net/creator/dashboard</p>
      </div>

      <div className={styles.app} aria-hidden="true">
        <aside className={styles.side}>
          <p className={styles.sideTitle}>Creator</p>
          <ul>
            <li className={styles.active}>Overview</li>
            <li>Discover campaigns</li>
            <li>My videos</li>
            <li>Social accounts</li>
            <li>Earnings</li>
            <li>Withdrawals</li>
          </ul>
        </aside>

        <div className={styles.main}>
          <div className={styles.top}>
            <p className={styles.pageTitle}>Overview</p>
            <span className="badge-demo">Demo data</span>
          </div>

          <div className={styles.wallet}>
            {wallet.map((w) => (
              <div key={w.label} className={w.tone === "available" ? styles.available : undefined}>
                <p className={styles.wLabel}>{w.label}</p>
                <p className={`${styles.wValue} num`}>
                  <span>USD</span> {w.value}
                </p>
                <p className={styles.wNote}>{w.note}</p>
              </div>
            ))}
          </div>

          <div className={styles.tableWrap}>
            <p className={styles.tableTitle}>Submitted videos · Halden Coffee launch (fictional)</p>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Video</th>
                  <th className={styles.hideSm}>Reported</th>
                  <th>Eligible</th>
                  <th>Earning</th>
                  <th className={styles.hideSm}>Last sync</th>
                </tr>
              </thead>
              <tbody>
                {videos.map((v) => (
                  <tr key={v.title}>
                    <td>
                      <span className={styles.vTitle}>{v.title}</span>
                      <span className={styles.vMeta}>{v.platform}</span>
                    </td>
                    <td className={`${styles.hideSm} num`}>{v.reported}</td>
                    <td className="num">{v.eligible}</td>
                    <td className="num">
                      {v.amount}
                      <span className={v.status === "Pending" ? styles.pillPending : styles.pillEstimated}>
                        {v.status}
                      </span>
                    </td>
                    <td className={`${styles.hideSm} ${styles.sync}`}>{v.sync}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <figcaption className={styles.caption}>
        Illustrative preview of the creator workspace. The brand, videos and amounts are fictional.
      </figcaption>
    </figure>
  );
}
