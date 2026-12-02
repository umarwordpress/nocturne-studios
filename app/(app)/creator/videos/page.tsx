import type { Metadata } from "next";
import { SubmitVideoForm } from "@/components/app/Forms";
import { Badge, Callout, EmptyState, Money, PageHeader, Panel, Segmented, Table, ui } from "@/components/app/ui";
import { getCreatorSubmissions, getMarketplace, getJoinedCampaignIds } from "@/lib/data";
import { requireCreator } from "@/lib/session";
import { formatDateTime, formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: "My videos" };

const isLive = (status: string) => status === "Tracking" || status === "Under review";

export default async function MyVideos({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const tab = (await searchParams).tab === "past" ? "past" : "live";
  const { user } = await requireCreator();
  const [all, joined, market] = await Promise.all([
    getCreatorSubmissions(user.id),
    getJoinedCampaignIds(user.id),
    getMarketplace(),
  ]);
  const live = all.filter((s) => isLive(s.status));
  const subs = tab === "live" ? live : all.filter((s) => !isLive(s.status));
  const open = market.filter((c) => c.status === "Active" && joined.has(c.id));

  return (
    <>
      <PageHeader title="My videos" description="Every submitted video, its latest metrics and how much of it counts." />

      <Callout>
        <strong>Submit videos as soon as you post them.</strong> Views gained before you submit don&apos;t count toward
        earnings.
      </Callout>

      <Panel title="Submit a video" description="YouTube only for now. Other platforms will be added once their APIs give reliable metrics.">
        <SubmitVideoForm campaigns={open.map((c) => ({ id: c.id, title: c.title }))} />
      </Panel>

      <Segmented
        label="Videos"
        current={tab}
        items={[
          { key: "live", label: "Live", href: "?tab=live", count: live.length },
          { key: "past", label: "Past", href: "?tab=past", count: all.length - live.length },
        ]}
      />

      <Panel flush>
        {subs.length === 0 ? (
          <EmptyState
            title={tab === "live" ? "No videos being tracked" : "No past videos"}
            body="Join a campaign, publish your video, then submit its link here."
          />
        ) : (
          <Table caption="Submitted videos">
            <thead>
              <tr>
                <th>Video</th>
                <th>Review</th>
                <th className="r">Reported views</th>
                <th className="r">Eligible views</th>
                <th className="r">Earning</th>
                <th>Earning status</th>
                <th>Last sync</th>
              </tr>
            </thead>
            <tbody>
              {subs.map((s) => (
                <tr key={s.id}>
                  <td className="wrap">
                    <span className={ui.cellTitle}>{s.title}</span>
                    <span className={ui.cellMeta}>
                      {s.campaign.title} · {s.platform} · Submitted {formatDateTime(s.submittedAt)}
                    </span>
                    {s.rejectionReason && <span className={ui.cellError}>Rejected: {s.rejectionReason}</span>}
                  </td>
                  <td>
                    <Badge status={s.status} />
                  </td>
                  <td className="r num">{formatNumber(s.reported)}</td>
                  <td className="r num">{formatNumber(s.eligible)}</td>
                  <td className="r">
                    <Money minor={s.earningMinor} currency={s.currency} />
                  </td>
                  <td>
                    <Badge status={s.earningStatus} />
                  </td>
                  <td>
                    {s.sync.ok ? (
                      <span className={ui.cellMeta}>{s.sync.lastSuccessAt ? formatDateTime(s.sync.lastSuccessAt) : "Waiting for first sync"}</span>
                    ) : (
                      <>
                        <Badge status="Error" />
                        <span className={ui.cellError}>{s.sync.error}</span>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Panel>
    </>
  );
}
