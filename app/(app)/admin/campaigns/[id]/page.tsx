import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlatformIcon } from "@/components/Icons";
import { CampaignNumbersForm } from "@/components/app/Forms";
import { Badge, EmptyState, Meter, Money, PageHeader, Panel, Stat, StatGrid, Table, ui } from "@/components/app/ui";
import { getCampaign } from "@/lib/data";
import { requireUser } from "@/lib/session";
import { formatDateTime, formatMoney, formatNumber, formatRate } from "@/lib/format";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await getCampaign((await params).id))?.title ?? "Campaign" };
}

export default async function AdminCampaign({ params }: Props) {
  await requireUser("admin");
  const c = await getCampaign((await params).id);
  if (!c) notFound();
  const cur = c.currency;

  return (
    <>
      <PageHeader
        back={{ href: "/admin", label: "Overview" }}
        title={c.title}
        description={
          <>
            {c.brand.name} · <Badge status={c.status} /> · {formatDateTime(c.startsAt)} → {formatDateTime(c.endsAt)}
          </>
        }
      />

      <StatGrid>
        <Stat label="Participants" value={formatNumber(c.participants)} note={`${formatNumber(c.videos)} videos submitted`} />
        <Stat label="Reported views" value={formatNumber(c.reported)} />
        <Stat label="Eligible views" value={formatNumber(c.eligible)} />
        <Stat label={`Estimated spend · ${cur}`} value={formatMoney(c.estimatedSpend, cur)} note={`Approved ${formatMoney(c.approvedSpend, cur)}`} />
      </StatGrid>

      <Panel title="Budget" description={formatRate(c.rateMinor, cur)}>
        <Meter value={c.estimatedSpend} max={c.budgetMinor} label="Budget used" />
        <p className={ui.cellMeta} style={{ marginTop: 8 }}>
          {formatMoney(c.remainingBudget, cur)} remaining of {formatMoney(c.budgetMinor, cur)}.
        </p>
      </Panel>

      <Panel
        title="Numbers from outside the platform"
        description="Shown to the brand as part of the totals above. Budget already used counts as approved spend."
      >
        <CampaignNumbersForm
          campaignId={c.id}
          currency={cur}
          values={{
            spent: (c.spentOffsetMinor / 100).toFixed(2),
            participants: c.participantsOffset,
            reported: c.viewsOffset,
            eligible: c.eligibleOffset,
            videos: c.videosOffset,
          }}
        />
      </Panel>

      <Panel title="Submitted videos" flush>
        {c.submissions.length === 0 ? (
          <EmptyState title="No videos yet" body="Submissions on the platform appear here." />
        ) : (
          <Table caption="Submitted videos">
            <thead>
              <tr>
                <th>Video</th>
                <th>Creator</th>
                <th className="r">Reported</th>
                <th className="r">Eligible</th>
                <th className="r">Spend</th>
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
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Panel>
    </>
  );
}
