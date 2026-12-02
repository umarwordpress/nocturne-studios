import AppShell from "@/components/app/AppShell";
import { requireBrand } from "@/lib/session";

export default async function BrandLayout({ children }: { children: React.ReactNode }) {
  const { brand } = await requireBrand();
  return (
    <AppShell role="brand" account={brand.brandName} demo={process.env.DEMO_MODE === "true"}>
      {children}
    </AppShell>
  );
}
