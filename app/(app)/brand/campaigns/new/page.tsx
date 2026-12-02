import type { Metadata } from "next";
import CampaignForm from "@/components/app/CampaignForm";
import { PageHeader, Panel } from "@/components/app/ui";

export const metadata: Metadata = { title: "Create campaign" };

export default function NewCampaign() {
  return (
    <>
      <PageHeader
        back={{ href: "/brand/campaigns", label: "My campaigns" }}
        title="Create campaign"
        description="Creators see every rule here before they join. Our team reviews the brief before it goes live."
      />
      <div style={{ maxWidth: 860 }}>
        <Panel>
          <div style={{ paddingTop: 24 }}>
            <CampaignForm />
          </div>
        </Panel>
      </div>
    </>
  );
}
