import type { Metadata } from "next";
import { PlatformIcon } from "@/components/Icons";
import { notFound } from "next/navigation";
import { CampaignAssetsForm, JoinReviewButtons, SubmitDraftButton } from "@/components/app/Forms";
import { Badge, Callout, EmptyState, Meter, Money, PageHeader, Panel, Stat, StatGrid, Table, ui } from "@/components/app/ui";
import { getCampaign, getCampaignJoins } from "@/lib/data";
import { requireBrand } from "@/lib/session";
import { formatDateTime, formatMoney, formatNumber, formatRate, formatCountryRates } from "@/lib/format";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await getCampaign((await params).id))?.title ?? "Campaign" };
}

export default async function BrandCampaignReport({ params }: Props) {
  const { brand } = await requireBrand();
  const c = await getCampaign((await params).id);
  // A brand may only see its own campaigns.
  if (!c || c.brandId !== brand.id) notFound();
  const cur = c.currency;
  const joins = await getCampaignJoins(c.id);
  const waiting = joins.filter((j) => j.status === "Pending").length;

  return (
    <>
      <PageHeader
        back={{ href: "/brand/campaigns", label: "My campaigns" }}
        title={c.title}
        description={
          <>
            <Badge status={c.status} /> · {formatDateTime(c.startsAt)} → {formatDateTime(c.endsAt)}
          </>
        }
      />

      {c.status === "Pending approval" && (
        <Callout tone="warning">
          Submitted for approval {c.submittedForApprovalAt && formatDateTime(c.submittedForApprovalAt)}. Creators can&apos;t
          see this campaign until our team approves it.
        </Callout>
      )}
      {c.status === "Draft" && (
        <Callout>
          <p style={{ marginBottom: 12 }}>This is a draft. Creators can&apos;t see it until our team approves it.</p>
          <SubmitDraftButton campaignId={c.id} />
        </Callout>
      )}
      {c.status === "Rejected" && (
        <Callout tone="danger">
          <strong>Not approved.</strong> {c.rejectionReason}
        </Callout>
      )}

      <StatGrid>
        <Stat label="Participants" value={c.participants} note={`${c.videos} videos submitted`} />
        <Stat label="Reported views" value={formatNumber(c.reported)} />
        <Stat label="Eligible views" value={formatNumber(c.eligible)} note={c.capViewsPerVideo ? `Cap ${formatNumber(c.capViewsPerVideo)} per video` : "No per-video cap"} />
        <Stat label={`Estimated spend · ${cur}`} value={formatMoney(c.estimatedSpend, cur)} note={`Approved ${formatMoney(c.approvedSpend, cur)}`} />
      </StatGrid>

      <Panel
        title="Budget"
        description={`${formatRate(c.rateMinor, cur)}${Object.keys(c.countryRates).length ? ` · By country: ${formatCountryRates(c.countryRates, cur)}` : ""}`}
      >
        <Meter value={c.estimatedSpend} max={c.budgetMinor} label="Budget used" />
        <p className={ui.cellMeta} style={{ marginTop: 8 }}>
          {formatMoney(c.remainingBudget, cur)} remaining of {formatMoney(c.budgetMinor, cur)}. The campaign stops
          accruing when the budget or the deadline is reached.
        </p>
      </Panel>

      <Panel
        title="Content to use"
        description="Logos, clips or a Google Drive folder for creators to use in their videos. Only creators you approve see these links."
      >
        <CampaignAssetsForm campaignId={c.id} assets={c.assets} />
      </Panel>

      <Panel
        title="Join requests"
        description={
          waiting
            ? `${waiting} ${waiting === 1 ? "creator is" : "creators are"} waiting. Approved creators can submit videos.`
            : "Creators ask to join; approved creators can submit videos."
        }
        flush
      >
        {joins.length === 0 ? (
          <EmptyState title="No requests yet" body="When a creator asks to join this campaign, they appear here." />
        ) : (
          <Table caption="Join requests">
            <thead>
              <tr>
                <th>Creator</th>
                <th>Requested</th>
                <th className="r">Status</th>
              </tr>
            </thead>
            <tbody>
              {joins.map((j) => (
                <tr key={j.creatorId}>
                  <td className="wrap">
                    <span className={ui.cellTitle}>{j.channel ?? j.name}</span>
                    {j.channel && <span className={ui.cellMeta}>{j.name}</span>}
                  </td>
                  <td className={ui.cellMeta}>{formatDateTime(j.joinedAt.toISOString())}</td>
                  <td className="r">
                    {j.status === "Pending" ? (
                      <JoinReviewButtons campaignId={c.id} creatorId={j.creatorId} name={j.channel ?? j.name} />
                    ) : (
                      <Badge status={j.status} />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Panel>

      <Panel title="Submitted videos" flush>
        {c.submissions.length === 0 ? (
          <EmptyState title="No videos yet" body="Submissions appear here as soon as creators send them." />
        ) : (
          <Table caption="Submitted videos">
            <thead>
              <tr>
                <th>Video</th>
                <th>Creator</th>
                <th className="r">Reported</th>
                <th className="r">Eligible</th>
                <th className="r">Spend</th>
                <th>Review</th>
              </tr>
            </thead>
            <tbody>
              {c.submissions.map((s) => (
                <tr key={s.id}>
                  <td className="wrap">
                    <span className={ui.cellTitle} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                    <span style={{ flex: "none", marginTop: 3 }}>
                      <PlatformIcon platform={s.platform} size={16} />
                    </span>
                    {s.title}
                  </span>
                    <span className={ui.cellMeta}>Submitted {formatDateTime(s.submittedAt)}</span>
                    {s.rejectionReason && <span className={ui.cellError}>Rejected: {s.rejectionReason}</span>}
                  </td>
                  <td>
                    {s.creator.name}
                    <span className={ui.cellMeta}>{s.creator.channel}</span>
                  </td>
                  <td className="r num">{formatNumber(s.reported)}</td>
                  <td className="r num">{formatNumber(s.eligible)}</td>
                  <td className="r">
                    <Money minor={s.earningMinor} currency={cur} />
                    <span className={ui.cellMeta}>{s.earningStatus}</span>
                  </td>
                  <td>
                    <Badge status={s.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Panel>

      <div className={ui.twoCol}>
        <Panel title="Content requirements">
          {c.guidelines.length ? (
            <ul className={ui.list}>
              {c.guidelines.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
          ) : (
            <p className="muted">None added yet.</p>
          )}
        </Panel>
        <Panel title="Eligibility">
          {c.eligibility.length ? (
            <ul className={ui.list}>
              {c.eligibility.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
          ) : (
            <p className="muted">None added yet.</p>
          )}
        </Panel>
      </div>
    </>
  );
}
