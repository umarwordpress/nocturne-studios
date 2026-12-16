import type { Metadata } from "next";
import { PlatformIcon } from "@/components/Icons";
import { SubmitVideoForm, ViewReportForm } from "@/components/app/Forms";
import { Badge, Callout, EmptyState, Money, PageHeader, Panel, Segmented, Table, ui } from "@/components/app/ui";
import { getCreatorSubmissions, getJoinedCampaignIds, getLatestViewReports, getMarketplace } from "@/lib/data";
import { isManual } from "@/lib/platforms";
import { requireCreator } from "@/lib/session";
import { formatDateTime, formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: "My videos" };

const isLive = (status: string) => status === "Tracking" || status === "Under review";

export default async function MyVideos({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const tab = (await searchParams).tab === "past" ? "past" : "live";
  const { user, profile } = await requireCreator();
  const [all, joined, market, reports] = await Promise.all([
    getCreatorSubmissions(user.id),
    getJoinedCampaignIds(user.id),
    getMarketplace({ id: user.id, country: profile.country }),
    getLatestViewReports(user.id),
  ]);
  const live = all.filter((s) => isLive(s.status));
  const subs = tab === "live" ? live : all.filter((s) => !isLive(s.status));
  const open = market.filter((c) => c.status === "Active" && joined.has(c.id));
  // Manual-platform videos whose campaign is still running can get new view counts.
  const reportable = live.filter((s) => isManual(s.platform) && s.campaign.status === "Active");

  return (
    <>
      <PageHeader title="My videos" description="Every submitted video, its latest metrics and how much of it counts." />

      <Callout>
        <strong>Submit videos as soon as you post them.</strong> Views gained before you submit don&apos;t count toward
        earnings.
      </Callout>

      <Panel
        title="Submit a video"
        description="YouTube views are tracked automatically. For TikTok, Instagram and Facebook you add your views with a screenshot, and our team verifies them."
      >
        <SubmitVideoForm campaigns={open.map((c) => ({ id: c.id, title: c.title, platforms: c.platforms }))} />
      </Panel>

      {reportable.length > 0 && (
        <Panel
          title="Update views"
          description="Send your latest TikTok, Instagram or Facebook views with an insights screenshot. Add a final count before the campaign ends: views after the end date don't count."
        >
          <ViewReportForm videos={reportable.map((s) => ({ id: s.id, label: `${s.platform} · ${s.title} · ${s.campaign.title}` }))} />
        </Panel>
      )}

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
                <th className="r">Eligible views</th>
                <th className="r">Earning</th>
                <th>Views updated</th>
              </tr>
            </thead>
            <tbody>
              {subs.map((s) => (
                <tr key={s.id}>
                  <td className="wrap">
                    <span className={ui.cellTitle} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                      <span style={{ flex: "none", marginTop: 3 }}>
                        <PlatformIcon platform={s.platform} size={16} />
                      </span>
                      {s.title}
                    </span>
                    <span className={ui.cellMeta}>
                      {s.campaign.title} · Submitted {formatDateTime(s.submittedAt)}
                    </span>
                    {s.rejectionReason && <span className={ui.cellError}>Rejected: {s.rejectionReason}</span>}
                  </td>
                  <td>
                    <Badge status={s.status} />
                  </td>
                  <td className="r num">
                    {formatNumber(s.eligible)}
                    <span className={ui.cellMeta}>of {formatNumber(s.reported)} reported</span>
                  </td>
                  <td className="r">
                    <Money minor={s.earningMinor} currency={s.currency} />
                    <span className={ui.cellMeta}>{s.earningStatus}</span>
                  </td>
                  <td>
                    {isManual(s.platform) && reports.get(s.id)?.status === "Pending" ? (
                      <>
                        <Badge status="Under review" />
                        <span className={ui.cellMeta}>{formatNumber(reports.get(s.id)!.views)} views being verified</span>
                      </>
                    ) : s.sync.ok ? (
                      <span className={ui.cellMeta}>
                        {s.sync.lastSuccessAt
                          ? `${isManual(s.platform) ? "Verified" : "Synced"} ${formatDateTime(s.sync.lastSuccessAt)}`
                          : isManual(s.platform)
                            ? "Waiting for your first view count"
                            : "Waiting for first sync"}
                      </span>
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
