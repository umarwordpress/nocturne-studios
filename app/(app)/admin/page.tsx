import type { Metadata } from "next";
import Link from "next/link";
import { PlatformIcon } from "@/components/Icons";
import { SpentOffsetForm } from "@/components/app/Forms";
import { EmptyState, Meter, Money, PageHeader, Panel, Stat, StatGrid, Table, ui } from "@/components/app/ui";
import { getAdminOverview, getPendingViewReports } from "@/lib/data";
import { requireUser } from "@/lib/session";
import { formatDateTime, formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: "Admin overview" };

export default async function AdminOverview() {
  await requireUser("admin");
  const [o, reports] = await Promise.all([getAdminOverview(), getPendingViewReports()]);
  const SHOW = 5; // keep the two side-by-side panels a similar height
  // Approved campaigns that haven't ended: scheduled ones too, so "Already used" can be set before launch.
  const live = o.campaigns.filter((c) => c.status === "Active" || c.status === "Scheduled" || c.status === "Paused");

  return (
    <>
      <PageHeader title="Overview" description="What needs attention first, then how live campaigns are running." />

      <StatGrid>
        <Stat label="Campaign approvals" value={o.pendingApprovals.length} note="Waiting for review" tone={o.pendingApprovals.length ? "warning" : undefined} />
        <Stat label="Withdrawals to process" value={o.pendingWithdrawals.length} note="Pending or processing" tone={o.pendingWithdrawals.length ? "warning" : undefined} />
        <Stat label="Views to verify" value={reports.length} note="TikTok, Instagram, Facebook" tone={reports.length ? "warning" : undefined} />
        <Stat label="Sync errors" value={o.syncErrors.length} note="Videos whose last sync failed" tone={o.syncErrors.length ? "danger" : undefined} />
      </StatGrid>
      <StatGrid>
        <Stat label="Creators" value={o.creators} />
        <Stat label="Brands" value={o.brands} note={`${o.unverifiedBrands} awaiting verification`} />
        <Stat label="Active campaigns" value={o.activeCampaigns} />
        <Stat label="Submitted videos" value={o.submissions} note={`${o.underReview} under review`} />
      </StatGrid>

      <div className={ui.twoCol}>
        <Panel
          title="Views to verify"
          description="Creator-reported counts waiting for a check"
          actions={reports.length > 0 && <Link href="/admin/views" className="text-link">Verify all</Link>}
        >
          {reports.length === 0 ? (
            <EmptyState title="Nothing to verify" body="New view reports appear here when creators send them." />
          ) : (
            <ul className={ui.list}>
              {reports.slice(0, SHOW).map((r) => (
                <li key={r.id}>
                  <strong>
                    <PlatformIcon platform={r.platform} size={14} /> {r.creator}
                  </strong>
                  <span className={ui.cellMeta}>
                    {formatNumber(r.views)} views · {r.campaign} · {formatDateTime(r.submittedAt)}
                  </span>
                </li>
              ))}
              {reports.length > SHOW && <li className={ui.cellMeta}>and {reports.length - SHOW} more</li>}
            </ul>
          )}
        </Panel>

        <Panel title="API sync health" description="YouTube Data API">
          {o.syncErrors.length === 0 ? (
            <p className="muted">All videos synced on their last attempt.</p>
          ) : (
            <ul className={ui.list}>
              {o.syncErrors.slice(0, SHOW).map((s) => (
                <li key={s.id}>
                  <strong>{s.title}</strong>
                  <span className={ui.cellError}>{s.sync.error}</span>
                  <span className={ui.cellMeta}>Last success {s.sync.lastSuccessAt ? formatDateTime(s.sync.lastSuccessAt) : "never"}</span>
                </li>
              ))}
              {o.syncErrors.length > SHOW && <li className={ui.cellMeta}>and {o.syncErrors.length - SHOW} more</li>}
            </ul>
          )}
        </Panel>
      </div>

      <Panel
        title="Waiting for approval"
        actions={<Link href="/admin/approvals" className="text-link">Review all</Link>}
        flush
      >
        <Table caption="Campaigns waiting for approval">
          <thead>
            <tr>
              <th>Campaign</th>
              <th>Brand</th>
              <th>Submitted</th>
              <th className="r">Budget</th>
            </tr>
          </thead>
          <tbody>
            {o.pendingApprovals.map((c) => (
              <tr key={c.id}>
                <td className={ui.cellTitle}>{c.title}</td>
                <td>
                  {c.brand.name}
                  <span className={ui.cellMeta}>{c.brand.verified ? "Verified" : "Not verified"}</span>
                </td>
                <td className={ui.cellMeta}>{c.submittedForApprovalAt && formatDateTime(c.submittedForApprovalAt)}</td>
                <td className="r">
                  <Money minor={c.budgetMinor} currency={c.currency} />
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Panel>

      <Panel
        title="Budget utilisation"
        description="Scheduled and active campaigns, estimated spend against budget. 'Already used' is budget spent before or outside the platform; it counts as approved spend. Leave participants or views empty to estimate them from the amount; recorded views count as reported and eligible."
        flush
      >
        {live.length === 0 ? (
          <EmptyState title="No live campaigns" body="Approved campaigns appear here until they end." />
        ) : (
        <Table caption="Budget utilisation">
          <thead>
            <tr>
              <th>Campaign</th>
              <th style={{ minWidth: 200 }}>Used</th>
              <th className="r">Estimated spend</th>
              <th>Already used · Participants · Views</th>
              <th>Ends</th>
            </tr>
          </thead>
          <tbody>
            {live.map((c) => (
              <tr key={c.id}>
                <td>
                  <span className={ui.cellTitle}>{c.title}</span>
                  <span className={ui.cellMeta}>
                    {c.brand.name} · {c.status}
                  </span>
                </td>
                <td>
                  <Meter value={c.estimatedSpend} max={c.budgetMinor} label={`${c.title} budget used`} />
                </td>
                <td className="r">
                  <Money minor={c.estimatedSpend} currency={c.currency} />
                </td>
                <td>
                  <SpentOffsetForm
                    campaignId={c.id}
                    current={(c.spentOffsetMinor / 100).toFixed(2)}
                    currency={c.currency}
                    participants={c.participantsOffset}
                    views={c.viewsOffset}
                  />
                </td>
                <td className={ui.cellMeta}>{formatDateTime(c.endsAt)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
        )}
      </Panel>
    </>
  );
}
