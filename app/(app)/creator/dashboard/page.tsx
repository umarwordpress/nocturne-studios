import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icons";
import CampaignCard from "@/components/app/CampaignCard";
import { Badge, Callout, EmptyState, Money, PageHeader, Panel, Stat, StatGrid, Table, ui } from "@/components/app/ui";
import { getCreatorSubmissions, getJoinStatuses, getMarketplace, getWallets } from "@/lib/data";
import { requireCreator } from "@/lib/session";
import { formatDateTime, formatMoney, formatNumber } from "@/lib/format";
import styles from "./home.module.css";

export const metadata: Metadata = { title: "Home" };

export default async function CreatorHome() {
  const { user, profile } = await requireCreator();
  const [subs, wallets, joins, market] = await Promise.all([
    getCreatorSubmissions(user.id),
    getWallets(user.id),
    getJoinStatuses(user.id),
    getMarketplace({ id: user.id, country: profile.country }),
  ]);
  const joined = new Set([...joins].filter(([, s]) => s === "Approved").map(([id]) => id));
  const active = market.filter((c) => joined.has(c.id) && c.status === "Active");
  const pending = market.filter((c) => joins.get(c.id) === "Pending");
  // Campaigns the creator hasn't asked to join yet, soonest-ending first.
  const open = market
    .filter((c) => !joins.has(c.id))
    .sort((a, b) => Date.parse(a.endsAt) - Date.parse(b.endsAt))
    .slice(0, 3);
  const syncErrors = subs.filter((s) => !s.sync.ok);
  const counted = subs.filter((s) => s.status !== "Rejected");

  // Same four states as the wallet in the product preview; a new account shows zeros.
  const walletRows = wallets.length
    ? wallets
    : [{ currency: "USD" as const, estimated: 0, pending: 0, available: 0, withdrawn: 0 }];

  return (
    <>
      <PageHeader
        title="Overview"
        description={`Welcome back, ${user.name}. Here is where every video and every amount stands.`}
        actions={
          <>
            <Link href="/creator/campaigns" className="btn btn-secondary">
              Discover campaigns
            </Link>
            <Link href="/creator/videos" className="btn btn-primary">
              <Icon name="plus" size={16} /> Submit video
            </Link>
          </>
        }
      />

      {syncErrors.length > 0 && (
        // One notice, not one per video: the details live on the Videos page.
        <Callout tone="warning">
          <strong>
            {syncErrors.length === 1 ? `“${syncErrors[0].title}” needs attention.` : `${syncErrors.length} videos need attention.`}
          </strong>{" "}
          {syncErrors.length === 1 ? syncErrors[0].sync.error : "Their latest views couldn't be read or were rejected."}{" "}
          <Link href="/creator/videos" className="text-link">
            See videos
          </Link>
        </Callout>
      )}

      {walletRows.map((w) => (
        <StatGrid key={w.currency}>
          <Stat label="Estimated" value={formatMoney(w.estimated, w.currency)} note="Not withdrawable" />
          <Stat label="Pending review" value={formatMoney(w.pending, w.currency)} note="Awaiting checks" />
          <Stat label="Available" value={formatMoney(w.available, w.currency)} note="Approved" tone="success" />
          <Stat label="Withdrawn" value={formatMoney(w.withdrawn, w.currency)} note="All time" />
        </StatGrid>
      ))}

      <Panel
        title="Open campaigns"
        description="Join one to ask the brand for a spot. Once they approve you, post your video and submit its link."
        actions={<Link href="/creator/campaigns" className="text-link">All campaigns</Link>}
      >
        {open.length ? (
          <div className={styles.grid}>
            {open.map((c) => (
              <CampaignCard key={c.id} campaign={c} />
            ))}
          </div>
        ) : (
          <p className={ui.cardSub}>No new campaigns right now. Check back soon.</p>
        )}
      </Panel>

      <Panel
        title="Submitted videos"
        description={`${formatNumber(counted.reduce((t, s) => t + s.reported, 0))} reported views, ${formatNumber(
          counted.reduce((t, s) => t + s.eligible, 0),
        )} eligible. Eligible views are what each campaign pays for.`}
        actions={<Link href="/creator/videos" className="text-link">All videos</Link>}
        flush
      >
        {subs.length === 0 ? (
          <EmptyState
            title="No videos yet"
            body="Join a campaign, publish your video, then submit its link."
            action={<Link href="/creator/campaigns" className="btn btn-secondary">Browse campaigns</Link>}
          />
        ) : (
          <Table caption="Submitted videos">
            <thead>
              <tr>
                <th>Video</th>
                <th className="r">Reported</th>
                <th className="r">Eligible</th>
                <th className="r">Earning</th>
                <th className="r">Last sync</th>
              </tr>
            </thead>
            <tbody>
              {subs.slice(0, 6).map((s) => (
                <tr key={s.id}>
                  <td className="wrap">
                    <span className={ui.cellTitle}>{s.title}</span>
                    <span className={ui.cellMeta}>{s.campaign.title}</span>
                  </td>
                  <td className="r num">{formatNumber(s.reported)}</td>
                  <td className="r num">{formatNumber(s.eligible)}</td>
                  <td className="r">
                    <span className={styles.earning}>
                      <Money minor={s.earningMinor} currency={s.currency} />
                      <Badge status={s.earningStatus} />
                    </span>
                  </td>
                  <td className={`r ${ui.cellMeta}`}>
                    {s.sync.lastSuccessAt ? formatDateTime(s.sync.lastSuccessAt) : "Not synced yet"}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Panel>

      <div className={ui.twoCol}>
        <Panel
          title="Active campaigns"
          description={`${joined.size} joined${pending.length ? `, ${pending.length} waiting for brand approval` : ""}.`}
          actions={<Link href="/creator/campaigns" className="text-link">Discover</Link>}
        >
          {active.length || pending.length ? (
            <ul className={ui.list}>
              {[...active, ...pending].map((c) => (
                <li key={c.id}>
                  <Link href={`/creator/campaigns/${c.id}`} className={ui.cellTitle}>
                    {c.title}
                  </Link>
                  <span className={ui.cellMeta}>
                    {joins.get(c.id) === "Pending" ? "Waiting for brand approval" : `Ends ${formatDateTime(c.endsAt)}`}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className={ui.cardSub}>You haven&apos;t joined an active campaign yet.</p>
          )}
        </Panel>

        <Panel
          title="Withdraw earnings"
          description="Only approved amounts can be withdrawn, once you pass the minimum threshold."
        >
          <div className={styles.actions}>
            <Link href="/creator/earnings" className="btn btn-secondary">
              View earnings
            </Link>
            <Link href="/creator/withdrawals" className="btn btn-primary">
              Request payout
            </Link>
          </div>
        </Panel>
      </div>
    </>
  );
}
