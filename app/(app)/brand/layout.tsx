import AppShell from "@/components/app/AppShell";
import { requireBrand } from "@/lib/session";

export default async function BrandLayout({ children }: { children: React.ReactNode }) {
  const { user, brand } = await requireBrand();
  return (
    <AppShell role="brand" account={brand.brandName} email={user.email} demo={process.env.DEMO_MODE === "true"}>
      {children}
    </AppShell>
  );
}
