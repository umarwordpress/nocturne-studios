import type { Metadata } from "next";
import { PlatformIcon } from "@/components/Icons";
import Link from "next/link";
import { Badge, Meter, Money, PageHeader, Panel, Stat, StatGrid, Table, ui } from "@/components/app/ui";
import { getBrandCampaigns } from "@/lib/data";
import { requireBrand } from "@/lib/session";
import { formatDateTime, formatMoney, formatNumber, type Currency } from "@/lib/format";

export const metadata: Metadata = { title: "Brand overview" };

export default async function BrandDashboard() {
  const { brand } = await requireBrand();
  const campaigns = await getBrandCampaigns(brand.id);
  const live = campaigns.filter((c) => c.status === "Active");
  const recent = campaigns
    .flatMap((c) => c.submissions)
    .sort((a, b) => Date.parse(b.submittedAt) - Date.parse(a.submittedAt))
    .slice(0, 6);
  // Totals are only meaningful within one currency, so sum per currency.
  const currencies = [...new Set(live.map((c) => c.currency))] as Currency[];

  return (
    <>
      <PageHeader
        title="Overview"
        description="Spend and views for your live campaigns, from the same snapshots creators see."
        actions={
          <Link href="/brand/campaigns/new" className="btn btn-primary">
            Create campaign
          </Link>
        }
      />

      <StatGrid>
        <Stat label="Active campaigns" value={live.length} note={`${campaigns.length} in total`} />
        <Stat label="Participants" value={live.reduce((t, c) => t + c.participants, 0)} note="Across active campaigns" />
        <Stat label="Reported views" value={formatNumber(live.reduce((t, c) => t + c.reported, 0))} note="Synced or verified, all platforms" />
        <Stat label="Eligible views" value={formatNumber(live.reduce((t, c) => t + c.eligible, 0))} note="What you pay for" />
      </StatGrid>

      {currencies.map((cur) => {
        const list = live.filter((c) => c.currency === cur);
        const sum = (k: "estimatedSpend" | "approvedSpend" | "remainingBudget" | "budgetMinor") =>
          list.reduce((t, c) => t + c[k], 0);
        return (
          <StatGrid key={cur}>
            <Stat label={`Budget · ${cur}`} value={formatMoney(sum("budgetMinor"), cur)} note="Active campaigns" />
            <Stat label={`Estimated spend · ${cur}`} value={formatMoney(sum("estimatedSpend"), cur)} note="Before review" />
            <Stat label={`Approved spend · ${cur}`} value={formatMoney(sum("approvedSpend"), cur)} note="Final, after review" />
            <Stat label={`Remaining · ${cur}`} value={formatMoney(sum("remainingBudget"), cur)} note="Budget minus estimated spend" />
          </StatGrid>
        );
      })}

      <Panel title="Campaigns" actions={<Link href="/brand/campaigns" className="text-link">All campaigns</Link>} flush>
        <Table caption="Campaigns">
          <thead>
            <tr>
              <th>Campaign</th>
              <th>Status</th>
              <th>Ends</th>
              <th style={{ minWidth: 180 }}>Budget used</th>
              <th className="r">Estimated spend</th>
            </tr>
          </thead>
          <tbody>
            {campaigns.map((c) => (
              <tr key={c.id}>
                <td className="wrap">
                  <Link href={`/brand/campaigns/${c.id}`} className={ui.cellTitle}>
                    {c.title}
                  </Link>
                  <span className={ui.cellMeta}>{c.participants} {c.participants === 1 ? "participant" : "participants"}</span>
                </td>
                <td>
                  <Badge status={c.status} />
                </td>
                <td className={ui.cellMeta}>{formatDateTime(c.endsAt)}</td>
                <td>
                  <Meter value={c.estimatedSpend} max={c.budgetMinor} label={`${c.title} budget used`} />
                </td>
                <td className="r">
                  <Money minor={c.estimatedSpend} currency={c.currency} />
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Panel>

      <Panel title="Latest submissions" flush>
        <Table caption="Latest submissions">
          <thead>
            <tr>
              <th>Video</th>
              <th>Creator</th>
              <th className="r">Eligible views</th>
              <th>Review</th>
            </tr>
          </thead>
          <tbody>
            {recent.map((s) => (
              <tr key={s.id}>
                <td className="wrap">
                  <span className={ui.cellTitle} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                    <span style={{ flex: "none", marginTop: 3 }}>
                      <PlatformIcon platform={s.platform} size={16} />
                    </span>
                    {s.title}
                  </span>
                  <span className={ui.cellMeta}>{s.campaign.title}</span>
                </td>
                <td>
                  {s.creator.name}
                  <span className={ui.cellMeta}>{s.creator.channel}</span>
                </td>
                <td className="r num">{formatNumber(s.eligible)}</td>
                <td>
                  <Badge status={s.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Panel>
    </>
  );
}
