import type { Metadata } from "next";
import { PlatformIcon } from "@/components/Icons";
import { ViewReportReview } from "@/components/app/Forms";
import { Callout, EmptyState, PageHeader, Panel, ui } from "@/components/app/ui";
import { getPendingViewReports } from "@/lib/data";
import { formatDateTime, formatNumber } from "@/lib/format";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "View verification" };

export default async function ViewReports() {
  await requireUser("admin");
  const reports = await getPendingViewReports();

  return (
    <>
      <PageHeader
        title="View verification"
        description="TikTok, Instagram and Facebook views reported by creators. Approved counts are what earnings are paid on."
      />
      <Callout>
        Open the video and compare the screenshot: same video, the view count readable, and no sign of editing. The first
        report for a video is its starting point; only views gained after it count.
      </Callout>

      {reports.length === 0 && (
        <Panel>
          <EmptyState title="Nothing to verify" body="New view reports appear here when creators send them." />
        </Panel>
      )}

      {reports.map((r) => (
        <Panel
          key={r.id}
          title={`${r.creator} · ${r.campaign}`}
          description={`Reported ${formatDateTime(r.submittedAt)}`}
        >
          <div className={ui.twoCol}>
            <a href={`/api/view-proof/${r.id}`} target="_blank" rel="noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element -- private, auth-checked image; next/image would cache it publicly */}
              <img
                src={`/api/view-proof/${r.id}`}
                alt={`Insights screenshot from ${r.creator} showing ${formatNumber(r.views)} views`}
                style={{ width: "100%", maxHeight: 420, objectFit: "contain", borderRadius: 12, background: "var(--card-hover)" }}
              />
            </a>
            <dl className={ui.kv}>
              <dt>Platform</dt>
              <dd style={{ display: "inline-flex", gap: 6, alignItems: "center", justifyContent: "flex-end" }}>
                <PlatformIcon platform={r.platform} size={16} /> {r.platform}
              </dd>
              <dt>Video</dt>
              <dd>
                <a href={r.url} target="_blank" rel="noreferrer">
                  Open video ↗
                </a>
              </dd>
              <dt>Reported views</dt>
              <dd className="num">
                <strong>{formatNumber(r.views)}</strong>
              </dd>
              <dt>Last verified</dt>
              <dd className="num">
                {r.lastVerified
                  ? `${formatNumber(r.lastVerified.views)} on ${formatDateTime(r.lastVerified.at)}`
                  : "None: this is the starting count"}
              </dd>
              {r.lastVerified && r.views < r.lastVerified.views && (
                <>
                  <dt>Check</dt>
                  <dd className={ui.cellError}>Lower than the last verified count.</dd>
                </>
              )}
              <dt>Video submitted</dt>
              <dd>{formatDateTime(r.videoSubmittedAt)}</dd>
            </dl>
          </div>
          <ViewReportReview reportId={r.id} />
        </Panel>
      ))}
    </>
  );
}
