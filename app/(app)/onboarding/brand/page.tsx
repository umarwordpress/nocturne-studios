import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthFrame from "@/components/app/AuthFrame";
import { BrandOnboardingForm } from "@/components/app/AuthForms";
import { getBrandForUser, requireUser } from "@/lib/session";
import { brandOnboardingAction } from "../../(auth)/actions";

export const metadata: Metadata = { title: "Set up your brand" };

export default async function BrandOnboarding() {
  const user = await requireUser("brand");
  if (await getBrandForUser(user.id)) redirect("/brand/dashboard");
  return (
    <AuthFrame title="Set up your brand" lede="Tell creators who you are. You can add your logo and company details later in settings.">
      <BrandOnboardingForm action={brandOnboardingAction} />
    </AuthFrame>
  );
}
