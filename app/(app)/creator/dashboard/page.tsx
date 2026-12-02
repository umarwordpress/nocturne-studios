import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icons";
import { Badge, Callout, EmptyState, Money, PageHeader, Panel, Stat, StatGrid, Table, ui } from "@/components/app/ui";
import { getCreatorSubmissions, getJoinedCampaignIds, getMarketplace, getWallets } from "@/lib/data";
import { requireCreator } from "@/lib/session";
import { formatDateTime, formatMoney, formatNumber } from "@/lib/format";
import styles from "./home.module.css";

export const metadata: Metadata = { title: "Home" };

export default async function CreatorHome() {
  const { user } = await requireCreator();
  const [subs, wallets, joined, market] = await Promise.all([
    getCreatorSubmissions(user.id),
    getWallets(user.id),
    getJoinedCampaignIds(user.id),
    getMarketplace(),
  ]);
  const active = market.filter((c) => joined.has(c.id) && c.status === "Active");
  const syncErrors = subs.filter((s) => !s.sync.ok);
  const counted = subs.filter((s) => s.status !== "Rejected");

  return (
    <>
      <PageHeader person={user.name} title="Home" />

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

      <div className={styles.layout}>
        <div>
          <StatGrid>
            <Stat label="Reported views" value={formatNumber(counted.reduce((t, s) => t + s.reported, 0))} />
            <Stat label="Eligible views" value={formatNumber(counted.reduce((t, s) => t + s.eligible, 0))} />
            <Stat label="Videos" value={subs.length} note={`${joined.size} campaigns joined`} />
          </StatGrid>

          <Panel
            title="Recent videos"
            description="Eligible views are what each campaign pays for."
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
            <Table caption="Recent videos">
              <thead>
                <tr>
                  <th>Video</th>
                  <th className="r">Eligible views</th>
                  <th className="r">Earning</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {subs.slice(0, 5).map((s) => (
                  <tr key={s.id}>
                    <td className="wrap">
                      <span className={ui.cellTitle}>{s.title}</span>
                      <span className={ui.cellMeta}>{s.campaign.title}</span>
                    </td>
                    <td className="r num">{formatNumber(s.eligible)}</td>
                    <td className="r">
                      <Money minor={s.earningMinor} currency={s.currency} />
                    </td>
                    <td>
                      <Badge status={s.earningStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
            )}
          </Panel>
        </div>

        <aside className={styles.side}>
          {wallets.map((w) => (
            <section key={w.currency} className={ui.card}>
              <p className={ui.cardLabel}>Available balance · {w.currency}</p>
              <p className={`${ui.balanceValue} num`}>{formatMoney(w.available, w.currency)}</p>
              <p className={ui.cardSub}>
                {formatMoney(w.estimated + w.pending, w.currency)} estimated or pending
              </p>
              <Link href="/creator/earnings" className={`btn btn-secondary ${styles.full}`}>
                Go to earnings
              </Link>
            </section>
          ))}

          <section className={ui.card}>
            <h2 className={styles.cardTitle}>Submit videos</h2>
            <Link href="/creator/videos" className={`btn btn-secondary ${styles.full}`}>
              <Icon name="plus" size={16} /> Add video
            </Link>
          </section>

          <section className={ui.card}>
            <h2 className={styles.cardTitle}>Active campaigns</h2>
            {active.length ? (
              <ul className={ui.list}>
                {active.map((c) => (
                  <li key={c.id}>
                    <Link href={`/creator/campaigns/${c.id}`} className={ui.cellTitle}>
                      {c.title}
                    </Link>
                    <span className={ui.cellMeta}>Ends {formatDateTime(c.endsAt)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={ui.cardSub}>You haven&apos;t joined an active campaign yet.</p>
            )}
          </section>
        </aside>
      </div>
    </>
  );
}
