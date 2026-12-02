import AppShell from "@/components/app/AppShell";
import { requireUser } from "@/lib/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("admin");
  return (
    <AppShell role="admin" account={user.name} email={user.email} demo={process.env.DEMO_MODE === "true"}>
      {children}
    </AppShell>
  );
}
