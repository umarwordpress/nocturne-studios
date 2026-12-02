import AppShell from "@/components/app/AppShell";
import { requireCreator } from "@/lib/session";

export default async function CreatorLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireCreator();
  return (
    <AppShell role="creator" account={user.name} demo={process.env.DEMO_MODE === "true"}>
      {children}
    </AppShell>
  );
}
