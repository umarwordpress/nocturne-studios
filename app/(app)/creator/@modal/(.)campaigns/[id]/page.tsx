import CampaignDetail from "@/components/app/CampaignDetail";
import Modal from "@/components/app/Modal";

// Opening a campaign from the list shows it here; a refresh or shared link renders the full page instead.
export default async function CampaignModal({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Modal labelledBy="campaign-title">
      <CampaignDetail id={(await params).id} inModal />
    </Modal>
  );
}
