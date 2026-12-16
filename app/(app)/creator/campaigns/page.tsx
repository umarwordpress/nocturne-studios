import type { Metadata } from "next";
import CampaignCard from "@/components/app/CampaignCard";
import { PageHeader, Segmented } from "@/components/app/ui";
import { getJoinStatuses, getMarketplace, type EnrichedCampaign } from "@/lib/data";
import { requireCreator } from "@/lib/session";
import styles from "./campaigns.module.css";

export const metadata: Metadata = { title: "Campaigns" };

const sorts = {
  ending: { label: "Ending soon", fn: (a: EnrichedCampaign, b: EnrichedCampaign) => Date.parse(a.endsAt) - Date.parse(b.endsAt) },
  budget: {
    label: "Budget available",
    fn: (a: EnrichedCampaign, b: EnrichedCampaign) => b.remainingBudget / b.budgetMinor - a.remainingBudget / a.budgetMinor,
  },
  // Rates in different currencies aren't comparable, so group by currency first.
  rate: {
    label: "Pay rate",
    fn: (a: EnrichedCampaign, b: EnrichedCampaign) => a.currency.localeCompare(b.currency) || b.rateMinor - a.rateMinor,
  },
};
type SortKey = keyof typeof sorts;

export default async function DiscoverCampaigns({ searchParams }: { searchParams: Promise<{ sort?: string }> }) {
  const { sort } = await searchParams;
  const key: SortKey = sort && sort in sorts ? (sort as SortKey) : "ending";
  const { user, profile } = await requireCreator();
  const [joined, market] = await Promise.all([getJoinStatuses(user.id), getMarketplace({ id: user.id, country: profile.country })]);
  const list = market.sort(sorts[key].fn);

  return (
    <>
      <PageHeader title="Campaigns for you" description="Join a campaign, post, and earn for every eligible view." />
      <Segmented
        label="Sort campaigns"
        current={key}
        items={(Object.keys(sorts) as SortKey[]).map((k) => ({ key: k, label: sorts[k].label, href: `?sort=${k}` }))}
      />
      <div className={styles.grid}>
        {list.map((c) => (
          <CampaignCard key={c.id} campaign={c} join={joined.get(c.id)} />
        ))}
      </div>
    </>
  );
}
