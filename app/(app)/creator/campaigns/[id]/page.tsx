import type { Metadata } from "next";
import CampaignDetail from "@/components/app/CampaignDetail";
import { getCampaign } from "@/lib/data";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await getCampaign((await params).id);
  return { title: c?.title ?? "Campaign" };
}

export default async function CampaignPage({ params }: Props) {
  return <CampaignDetail id={(await params).id} />;
}
