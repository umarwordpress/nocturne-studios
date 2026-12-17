import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon, PlatformIcon, type IconName } from "@/components/Icons";
import { isManual } from "@/lib/platforms";
import { JoinCampaignButton } from "@/components/app/Forms";
import { BrandMark, Meter } from "@/components/app/ui";
import { getCampaign, getJoinStatuses } from "@/lib/data";
import { requireCreator } from "@/lib/session";
import { earningMinor } from "@/lib/earnings";
import { parseAsset } from "@/lib/campaign-schema";
import { formatDate, formatDateTime, formatMoney, formatNumber } from "@/lib/format";
import styles from "./CampaignDetail.module.css";

/** Full campaign brief for creators. Rendered as a page and, from the campaigns list, inside a modal. */
export default async function CampaignDetail({ id, inModal = false }: { id: string; inModal?: boolean }) {
  const { user, profile } = await requireCreator();
  const c = await getCampaign(id, { id: user.id, country: profile.country });
  // Creators only see campaigns that are open to them.
  const join = c ? (await getJoinStatuses(user.id)).get(c.id) : undefined;
  const joined = join === "Approved";
  if (!c || (c.status !== "Active" && c.status !== "Scheduled" && !joined)) notFound();
  const usedPct = Math.min(100, Math.round((c.estimatedSpend / c.budgetMinor) * 100));
  const exampleViews = 10000;
  const assets = c.assets.map(parseAsset).filter((a) => a !== null);

  const howItWorks: { icon: IconName; title: string; body: string }[] = [
    {
      icon: "link",
      title: "Submit as soon as you post",
      body: "We record your video's view count when you submit it. Only views gained after that count.",
    },
    ...(c.platforms.some(isManual)
      ? [
          {
            icon: "chart" as IconName,
            title: "TikTok, Instagram and Facebook views",
            body: "These platforms don't share view counts with us. Add your views with an insights screenshot when you submit, and again before the campaign ends; our team verifies each one.",
          },
        ]
      : []),
    {
      icon: "review",
      title: "Post review",
      body: "Our team checks each video against the requirements above. Rejected videos earn nothing, and you'll see why.",
    },
    {
      icon: "chart",
      title: "Caps and cut-off",
      body: `${c.capViewsPerVideo ? `Up to ${formatNumber(c.capViewsPerVideo)} eligible views per video, counted` : "Views count"} until ${formatDateTime(c.endsAt)}.`,
    },
    {
      icon: "wallet",
      title: "Payout",
      body: `For example, ${formatNumber(exampleViews)} eligible views earn ${formatMoney(earningMinor(exampleViews, c.rateMinor), c.currency)}. Earnings are reviewed after the campaign ends, then become available.`,
    },
  ];

  return (
    <article className={styles.wrap} data-modal={inModal || undefined}>
      {!inModal && (
        <Link href="/creator/campaigns" className={styles.back}>
          ← Campaigns
        </Link>
      )}

      <header className={styles.header}>
        <BrandMark initials={c.brand.initials} logoUrl={c.brand.logoUrl} size={88} />
        <div className={styles.headText}>
          <p className={styles.brand}>{c.brand.name}</p>
          <h1 id="campaign-title">{c.title}</h1>
          <p className={styles.sub}>
            {c.status === "Scheduled" ? `Opens ${formatDateTime(c.startsAt)}` : `Started ${formatDate(c.startsAt)}`}
          </p>
        </div>
        <span className={styles.status}>{c.status === "Active" ? "Live" : c.status}</span>
      </header>

      <dl className={styles.strip}>
        <div>
          <dt>Ends</dt>
          <dd>{formatDate(c.endsAt)}</dd>
          <dd className={styles.small}>{c.participants} {c.participants === 1 ? "participant" : "participants"}</dd>
        </div>
        <div>
          <dt>Platforms</dt>
          <dd style={{ display: "flex", gap: 8, justifyContent: "center" }}>
            {c.platforms.map((p) => (
              <PlatformIcon key={p} platform={p} size={22} />
            ))}
          </dd>
        </div>
        <div>
          <dt>Total budget</dt>
          <dd className="num">{formatMoney(c.budgetMinor, c.currency)}</dd>
          <dd className={styles.small}>{usedPct}% used</dd>
        </div>
        <div>
          <dt>Payout</dt>
          <dd className="num">{formatMoney(c.rateMinor, c.currency)}</dd>
          <dd className={styles.small}>Per 1K eligible views</dd>
        </div>
      </dl>

      <section className={styles.section}>
        <h2>Rates by platform</h2>
        <div className={styles.rates}>
          {c.platforms.map((p) => (
            <div key={p} className={styles.rateCard}>
              <span className={styles.rateHead}>
                <PlatformIcon platform={p} size={16} /> {p}
              </span>
              <span className={`${styles.rateValue} num`}>{formatMoney(c.rateMinor, c.currency)} / 1K</span>
              <span className={styles.small}>{isManual(p) ? "Views verified from insights" : "Views tracked automatically"}</span>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 12 }}>
          <span className={styles.small}>
            {formatMoney(c.remainingBudget, c.currency)} of {formatMoney(c.budgetMinor, c.currency)} budget available, shared
            across platforms
          </span>
          <Meter value={c.estimatedSpend} max={c.budgetMinor} label="Budget used" />
        </div>
      </section>

      <section className={styles.section}>
        <h2>Details</h2>
        <p className={styles.body}>{c.summary}</p>
      </section>

      <section className={styles.section}>
        <h2>What to include</h2>
        <ul className={styles.rows}>
          {c.guidelines.map((g) => (
            <li key={g}>
              <span className={styles.rowIcon}>
                <Icon name="rules" size={16} />
              </span>
              {g}
            </li>
          ))}
        </ul>
      </section>

      {(assets.length > 0 || c.brand.logoUrl) && (
        <section className={styles.section}>
          <h2>Content to use</h2>
          {joined ? (
            <ul className={styles.rows}>
              {c.brand.logoUrl && (
                <li>
                  <span className={styles.rowIcon}>
                    <Icon name="link" size={16} />
                  </span>
                  <a href={c.brand.logoUrl} download className="text-link">
                    {c.brand.name} logo
                  </a>
                </li>
              )}
              {assets.map((a) => (
                <li key={a.url}>
                  <span className={styles.rowIcon}>
                    <Icon name="link" size={16} />
                  </span>
                  <a href={a.url} target="_blank" rel="noopener noreferrer" className="text-link">
                    {a.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.body}>The brand shares its logo and content with creators it approves for this campaign.</p>
          )}
        </section>
      )}

      <section className={styles.section}>
        <h2>Who can join</h2>
        <ul className={styles.rows}>
          {c.eligibility.map((g) => (
            <li key={g}>
              <span className={styles.rowIcon}>
                <Icon name="users" size={16} />
              </span>
              {g}
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section}>
        <p className={styles.kicker}>Campaigns on Nocturne</p>
        <h2>How it works</h2>
        <ul className={styles.rows}>
          {howItWorks.map((h) => (
            <li key={h.title}>
              <span className={styles.rowIcon}>
                <Icon name={h.icon} size={16} />
              </span>
              <span>
                <strong>{h.title}</strong>
                <span className={styles.rowBody}>{h.body}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className={styles.joinBar}>
        <p className={styles.small}>The rate is fixed for the whole campaign. Only views after you submit count.</p>
        {joined ? (
          <Link href="/creator/videos" className={`btn btn-primary ${styles.joinBtn}`}>
            You&apos;ve joined · Submit a video
          </Link>
        ) : (
          <JoinCampaignButton
            campaignId={c.id}
            disabledReason={
              join === "Pending"
                ? "Request sent. You can submit videos once the brand approves you."
                : join === "Rejected"
                  ? "The brand declined your request for this campaign."
                  : c.status === "Scheduled"
                    ? `Opens ${formatDateTime(c.startsAt)}.`
                    : undefined
            }
          />
        )}
      </div>
    </article>
  );
}
