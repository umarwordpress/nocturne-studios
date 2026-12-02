import type { Metadata } from "next";
import Link from "next/link";
import { PlatformIcon } from "@/components/Icons";
import { Badge, EmptyState, Money, PageHeader, Panel, Table, ui } from "@/components/app/ui";
import { getBrandCampaigns } from "@/lib/data";
import { requireBrand } from "@/lib/session";
import { formatDateTime, formatNumber, formatRate } from "@/lib/format";

export const metadata: Metadata = { title: "My campaigns" };

export default async function BrandCampaigns() {
  const { brand } = await requireBrand();
  const campaigns = await getBrandCampaigns(brand.id);
  return (
    <>
      <PageHeader
        title="My campaigns"
        description="Drafts, campaigns waiting for approval and everything that has run."
        actions={
          <Link href="/brand/campaigns/new" className="btn btn-primary">
            Create campaign
          </Link>
        }
      />
      <Panel flush>
        {campaigns.length === 0 ? (
          <EmptyState
            title="No campaigns yet"
            body="Write your first brief. Our team reviews it before it goes live."
            action={<Link href="/brand/campaigns/new" className="btn btn-primary">Create campaign</Link>}
          />
        ) : (
          <Table caption="My campaigns">
            <thead>
              <tr>
                <th>Campaign</th>
                <th>Status</th>
                <th>Rate</th>
                <th className="r">Eligible views</th>
                <th className="r">Budget</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((c) => (
                <tr key={c.id}>
                  <td className="wrap">
                    <Link href={`/brand/campaigns/${c.id}`} className={ui.cellTitle}>
                      {c.title}
                    </Link>
                    <span className={ui.cellMeta} style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                      {c.platforms.map((p) => (
                        <PlatformIcon key={p} platform={p} size={14} />
                      ))}
                      <span>
                        {formatDateTime(c.startsAt)} → {formatDateTime(c.endsAt)}
                      </span>
                    </span>
                  </td>
                  <td>
                    <Badge status={c.status} />
                  </td>
                  <td className={ui.cellMeta}>{formatRate(c.rateMinor, c.currency)}</td>
                  <td className="r num">{formatNumber(c.eligible)}</td>
                  <td className="r">
                    <Money minor={c.budgetMinor} currency={c.currency} />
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
