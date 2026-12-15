import Link from "next/link";
import { Reveal, Stagger, StaggerItem } from "./motion/Motion";
import { links, steps } from "@/lib/site";
import styles from "./Sections.module.css";

export { default as FaqList } from "./FaqList";

/** Eyebrow, two-tone heading and a short description: the opener every section uses. */
export function SectionHead({
  eyebrow,
  title,
  dim,
  lede,
  center = false,
  children,
}: {
  eyebrow: string;
  title: string;
  dim?: string;
  lede?: React.ReactNode;
  center?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <Reveal className={`section-head${center ? " center" : ""}`}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="h2">
        {title}
        {dim && <span className="dim"> {dim}</span>}
      </h2>
      {lede && <p className="lede">{lede}</p>}
      {children}
    </Reveal>
  );
}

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
    <section className={styles.intro}>
      <div className={styles.introGlow} aria-hidden="true" />
      <Reveal className="container">
        {eyebrow && <p className={styles.introPill}>{eyebrow}</p>}
        <h1 className="display h1">
          {title}
          {dim && <span className="dim"> {dim}</span>}
        </h1>
        <p className="lede">{lede}</p>
        {children && <div className={styles.introActions}>{children}</div>}
      </Reveal>
    </section>
  );
}

export function Steps() {
  return (
    <Stagger as="ol" className={styles.steps} gap={0.12}>
      {steps.map((s, i) => (
        <StaggerItem key={s.title} lift>
          <span className={`${styles.stepNum} num`} aria-hidden="true">
            {String(i + 1).padStart(2, "0")}
          </span>
          <h3>{s.title}</h3>
          <p>{s.body}</p>
        </StaggerItem>
      ))}
    </Stagger>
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
    <Reveal>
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
    </Reveal>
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
      <Reveal className="container">
        <div className={`section-ink ${styles.cta}`}>
          <div className={styles.ctaGlow} aria-hidden="true" />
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
      </Reveal>
    </section>
  );
}
