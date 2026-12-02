import Link from "next/link";
import { faqs, links, steps, type Faq } from "@/lib/site";
import styles from "./Sections.module.css";

export function PageIntro({
  eyebrow,
  title,
  dim,
  lede,
  children,
}: {
  eyebrow?: string;
  title: string;
  dim?: string;
  lede: string;
  children?: React.ReactNode;
}) {
  return (
    <section className={`dots ${styles.intro}`}>
      <div className="container">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="display h1">
          {title}
          {dim && <span className="dim"> {dim}</span>}
        </h1>
        <p className="lede">{lede}</p>
        {children && <div className={styles.introActions}>{children}</div>}
      </div>
    </section>
  );
}

export function Steps() {
  return (
    <ol className={styles.steps}>
      {steps.map((s, i) => (
        <li key={s.title}>
          <span className={`${styles.stepNum} num`} aria-hidden="true">
            {String(i + 1).padStart(2, "0")}
          </span>
          <h3>{s.title}</h3>
          <p>{s.body}</p>
        </li>
      ))}
    </ol>
  );
}

export function FaqList({ items = faqs }: { items?: Faq[] }) {
  return (
    <div className={styles.faq}>
      {items.map((f) => (
        <details key={f.q}>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}

// Worked example from the spec: earnings come from the change between cumulative
// snapshots after the submission baseline, never from adding snapshots together.
const snapshots = [
  { time: "10:00", views: 5000, note: "Baseline at submission" },
  { time: "11:00", views: 7000 },
  { time: "12:00", views: 9500 },
  { time: "13:00", views: 12000 },
];
const RATE = 2; // USD per 1,000 eligible views
const fmt = (n: number) => n.toLocaleString("en-US");

export function MeasurementExample() {
  const eligible = snapshots.at(-1)!.views - snapshots[0].views;
  const earning = ((eligible / 1000) * RATE).toFixed(2);

  return (
    <figure className={styles.example}>
      <table>
        <caption>
          Worked example: a campaign paying USD {RATE} per 1,000 eligible views, counting only views
          gained after the video was submitted.
        </caption>
        <thead>
          <tr>
            <th scope="col">Snapshot</th>
            <th scope="col">Reported total views</th>
            <th scope="col">Change</th>
          </tr>
        </thead>
        <tbody>
          {snapshots.map((s, i) => (
            <tr key={s.time}>
              <th scope="row" className="num">
                {s.time}
                {s.note && <span className={styles.note}>{s.note}</span>}
              </th>
              <td className="num">{fmt(s.views)}</td>
              <td className="num">{i === 0 ? "—" : `+${fmt(s.views - snapshots[i - 1].views)}`}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Eligible views</th>
            <td />
            <td className="num">{fmt(eligible)}</td>
          </tr>
          <tr>
            <th scope="row">Estimated earning</th>
            <td className={styles.formula}>
              {fmt(eligible)} ÷ 1,000 × USD {RATE}
            </td>
            <td className="num">USD {earning}</td>
          </tr>
        </tfoot>
      </table>
    </figure>
  );
}

export function CtaBand({
  title = "Ready when you are.",
  body = "Create a creator or brand account in a few minutes, or talk to us before you launch your first campaign.",
}: {
  title?: string;
  body?: string;
}) {
  return (
    <section className={styles.ctaSection}>
      <div className="container">
        <div className={`card dots ${styles.cta}`}>
          <h2 className="h2">{title}</h2>
          <p className="lede">{body}</p>
          <div className="btn-row">
            <a href={links.registerCreator} className="btn btn-primary">
              Join as a creator
            </a>
            <a href={links.registerBrand} className="btn btn-secondary">
              Launch a campaign
            </a>
            <Link href="/contact" className="btn btn-secondary">
              Talk to us
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
