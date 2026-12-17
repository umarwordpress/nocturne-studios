import type { Metadata } from "next";
import CampaignForm from "@/components/app/CampaignForm";
import { PageHeader, Panel } from "@/components/app/ui";
import { getPlatformSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Create campaign" };

export default async function NewCampaign() {
  const settings = await getPlatformSettings();
  return (
    <>
      <PageHeader
        back={{ href: "/brand/campaigns", label: "My campaigns" }}
        title="Create campaign"
        description="Creators see every rule here before they join. Our team reviews the brief before it goes live."
      />
      <Panel>
        <div style={{ paddingTop: 24 }}>
          <CampaignForm limits={settings} />
        </div>
      </Panel>
    </>
  );
}
