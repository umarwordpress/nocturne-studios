import type { Metadata } from "next";
import Link from "next/link";
import { Badge, EmptyState, Meter, Money, PageHeader, Panel, Stat, StatGrid, Table, ui } from "@/components/app/ui";
import { getAdminOverview } from "@/lib/data";
import { requireUser } from "@/lib/session";
import { formatDateTime, formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: "Admin overview" };

export default async function AdminOverview() {
  await requireUser("admin");
  const o = await getAdminOverview();
  const live = o.campaigns.filter((c) => c.status === "Active");

  return (
    <>
      <PageHeader title="Platform overview" description="What needs attention first, then how live campaigns are running." />

      <StatGrid>
        <Stat label="Campaign approvals" value={o.pendingApprovals.length} note="Waiting for review" tone={o.pendingApprovals.length ? "warning" : undefined} />
        <Stat label="Withdrawals to process" value={o.pendingWithdrawals.length} note="Pending or processing" tone={o.pendingWithdrawals.length ? "warning" : undefined} />
        <Stat label="Fraud reviews" value={o.fraudFlags.length} note="Open flags" tone={o.fraudFlags.length ? "danger" : undefined} />
        <Stat label="Sync errors" value={o.syncErrors.length} note="Videos whose last sync failed" tone={o.syncErrors.length ? "danger" : undefined} />
      </StatGrid>
      <StatGrid>
        <Stat label="Creators" value={o.creators} />
        <Stat label="Brands" value={o.brands} note={`${o.unverifiedBrands} awaiting verification`} />
        <Stat label="Active campaigns" value={o.activeCampaigns} />
        <Stat label="Submitted videos" value={o.submissions} note={`${o.underReview} under review`} />
      </StatGrid>

      <div className={ui.twoCol}>
        <Panel title="Fraud review queue" flush>
          {o.fraudFlags.length === 0 ? (
            <EmptyState title="Nothing flagged" body="Automatic fraud checks arrive with view tracking." />
          ) : (
          <Table caption="Fraud review queue">
            <thead>
              <tr>
                <th>Video</th>
                <th>Reason</th>
                <th className="r">Eligible views</th>
              </tr>
            </thead>
            <tbody>
              {o.fraudFlags.map((f) => (
                <tr key={f.id}>
                  <td className="wrap">
                    <span className={ui.cellTitle}>{f.submission.title}</span>
                    <span className={ui.cellMeta}>
                      {f.submission.creator.name} · {f.submission.campaign.title}
                    </span>
                  </td>
                  <td className="wrap">{f.reason}</td>
                  <td className="r num">{formatNumber(f.submission.eligible)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
          )}
        </Panel>

        <Panel title="API sync health" description="YouTube Data API">
          {o.syncErrors.length === 0 ? (
            <p className="muted">All videos synced on their last attempt.</p>
          ) : (
            <ul className={ui.list}>
              {o.syncErrors.map((s) => (
                <li key={s.id}>
                  <Badge status="Error" /> <strong>{s.title}</strong>
                  <span className={ui.cellError}>{s.sync.error}</span>
                  <span className={ui.cellMeta}>Last success {s.sync.lastSuccessAt ? formatDateTime(s.sync.lastSuccessAt) : "never"}</span>
                </li>
              ))}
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

      <Panel title="Budget utilisation" description="Active campaigns, estimated spend against budget." flush>
        <Table caption="Budget utilisation">
          <thead>
            <tr>
              <th>Campaign</th>
              <th style={{ minWidth: 200 }}>Used</th>
              <th className="r">Estimated spend</th>
              <th>Ends</th>
            </tr>
          </thead>
          <tbody>
            {live.map((c) => (
              <tr key={c.id}>
                <td>
                  <span className={ui.cellTitle}>{c.title}</span>
                  <span className={ui.cellMeta}>{c.brand.name}</span>
                </td>
                <td>
                  <Meter value={c.estimatedSpend} max={c.budgetMinor} label={`${c.title} budget used`} />
                </td>
                <td className="r">
                  <Money minor={c.estimatedSpend} currency={c.currency} />
                </td>
                <td className={ui.cellMeta}>{formatDateTime(c.endsAt)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Panel>
    </>
  );
}
