import AppShell from "@/components/app/AppShell";
import { requireCreator } from "@/lib/session";

export default async function CreatorLayout({ children, modal }: { children: React.ReactNode; modal: React.ReactNode }) {
  const { user } = await requireCreator();
  return (
    <AppShell role="creator" account={user.name} email={user.email} demo={process.env.DEMO_MODE === "true"}>
      {children}
      {modal}
    </AppShell>
  );
}
