import type { Metadata } from "next";
import { ReviewActions } from "@/components/app/Forms";
import { Badge, Callout, EmptyState, PageHeader, Panel, ui } from "@/components/app/ui";
import { getAdminOverview } from "@/lib/data";
import { requireUser } from "@/lib/session";
import { formatCountryRates, formatDateTime, formatMoney, formatNumber, formatRate } from "@/lib/format";

export const metadata: Metadata = { title: "Campaign approvals" };

export default async function Approvals() {
  await requireUser("admin");
  const pending = (await getAdminOverview()).pendingApprovals;

  return (
    <>
      <PageHeader
        title="Campaign approvals"
        description="Check the brief, budget and rules before creators can see a campaign. Rejections need a reason the brand can act on."
      />

      {pending.length === 0 && (
        <Panel>
          <EmptyState title="Nothing to review" body="New campaigns appear here when brands submit them." />
        </Panel>
      )}

      {pending.map((c) => (
        <Panel
          key={c.id}
          title={c.title}
          description={`${c.brand.name} · submitted ${c.submittedForApprovalAt ? formatDateTime(c.submittedForApprovalAt) : "—"}`}
          actions={<Badge status={c.status} />}
        >
          {!c.brand.verified && (
            <Callout tone="warning">This brand hasn&apos;t completed verification yet.</Callout>
          )}
          <p style={{ marginBottom: 16 }}>{c.summary}</p>
          <div className={ui.twoCol}>
            <dl className={ui.kv}>
              <dt>Runs</dt>
              <dd>
                {formatDateTime(c.startsAt)} → {formatDateTime(c.endsAt)}
              </dd>
              <dt>Reward</dt>
              <dd className="num">{formatRate(c.rateMinor, c.currency)}</dd>
              {Object.keys(c.countryRates).length > 0 && (
                <>
                  <dt>Rate by country</dt>
                  <dd className="num">{formatCountryRates(c.countryRates, c.currency)}</dd>
                </>
              )}
              <dt>Budget</dt>
              <dd className="num">{formatMoney(c.budgetMinor, c.currency)}</dd>
              <dt>Cap per video</dt>
              <dd className="num">{c.capViewsPerVideo ? `${formatNumber(c.capViewsPerVideo)} views` : "No cap"}</dd>
              <dt>Platforms</dt>
              <dd>{c.platforms.join(", ")}</dd>
            </dl>
            <div>
              <p className={ui.cellMeta}>Content requirements</p>
              <ul className={ui.list}>
                {c.guidelines.map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
            </div>
          </div>
          <ReviewActions entityId={c.id} subject={`“${c.title}”`} />
        </Panel>
      ))}
    </>
  );
}
