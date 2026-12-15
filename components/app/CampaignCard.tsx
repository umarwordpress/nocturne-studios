import Link from "next/link";
import { PlatformIcon } from "@/components/Icons";
import type { EnrichedCampaign } from "@/lib/data";
import { formatDate, formatMoney } from "@/lib/format";
import { BrandMark } from "./ui";
import styles from "./CampaignCard.module.css";

export default function CampaignCard({ campaign: c, joined }: { campaign: EnrichedCampaign; joined: boolean }) {
  const scheduled = c.status === "Scheduled";
  const usedPct = Math.min(100, Math.round((c.estimatedSpend / c.budgetMinor) * 100));

  return (
    <Link href={`/creator/campaigns/${c.id}`} className={styles.card}>
      <div className={styles.top}>
        <BrandMark initials={c.brand.initials} logoUrl={c.brand.logoUrl} size={56} />
        <div className={styles.head}>
          <span className={styles.brand}>
            {c.brand.name}
            {c.brand.verified && (
              <svg width="16" height="16" viewBox="0 0 16 16" role="img" aria-label="Verified brand">
                <circle cx="8" cy="8" r="7" fill="currentColor" />
                <path d="M5 8.2l2 2 4-4" stroke="var(--paper)" strokeWidth="1.6" fill="none" strokeLinecap="round" />
              </svg>
            )}
          </span>
          <span className={styles.meta}>
            Per view · {scheduled ? `Starts ${formatDate(c.startsAt)}` : `Ends ${formatDate(c.endsAt)}`}
          </span>
          {(joined || scheduled) && <span className={styles.tag}>{joined ? "Joined" : "Opens soon"}</span>}
        </div>
      </div>

      <p className={styles.title}>{c.title}</p>

      <div className={styles.bottom}>
        <div className={styles.platforms}>
          {c.platforms.map((p) => (
            <PlatformIcon key={p} platform={p} size={20} />
          ))}
          <span className={styles.budget}>
            {100 - usedPct}% budget left · {c.participants} joined
          </span>
        </div>
        <div className={styles.rate}>
          <span className={`${styles.rateValue} num`}>{formatMoney(c.rateMinor, c.currency)}</span>
          <span className={styles.rateUnit}>Per 1K eligible views</span>
        </div>
      </div>
    </Link>
  );
}
