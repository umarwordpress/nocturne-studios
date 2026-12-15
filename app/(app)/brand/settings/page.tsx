import type { Metadata } from "next";
import { AppearanceSettings, BrandLogoForm, ProfileForm } from "@/components/app/Settings";
import { Badge, PageHeader, Panel } from "@/components/app/ui";
import s from "@/components/app/settings-layout.module.css";
import { brandLogoUrl, getBrandSettings } from "@/lib/data";
import { requireBrand } from "@/lib/session";
import { removeBrandLogoAction, updateBrandProfileAction, uploadBrandLogoAction } from "../../actions";

export const metadata: Metadata = { title: "Company settings" };

const countries = ["Pakistan", "United Arab Emirates", "Saudi Arabia", "United Kingdom", "United States", "Other"];

export default async function BrandSettings() {
  const { user, brand } = await requireBrand();
  const { u, b } = await getBrandSettings(brand.id, user.id);
  return (
    <div className={s.page}>
      <PageHeader title="Company settings" description="Your public brand profile and contact details." />

      <Panel
        title="Company profile"
        description="Creators see the brand name and description on your campaigns."
        actions={<Badge status={b.verification === "Verified" ? "Approved" : b.verification === "Rejected" ? "Rejected" : "Pending"} />}
      >
        <ProfileForm
          action={updateBrandProfileAction}
          verifiedEmail={u.emailVerified}
          initial={{
            brandName: b.brandName,
            legalName: b.legalName ?? "",
            website: b.website ?? "",
            description: b.description ?? "",
            contactName: b.contactName ?? u.name,
            phone: b.phone ?? "",
            email: u.email,
            country: b.country ?? "Pakistan",
          }}
          fields={[
            { key: "brandName", label: "Public brand name", required: true, maxLength: 60, half: true },
            { key: "legalName", label: "Legal company name", maxLength: 120, half: true, help: "Changing this after verification restarts review." },
            { key: "website", label: "Website", type: "url", autoComplete: "url" },
            { key: "description", label: "Description", type: "textarea", maxLength: 280 },
            { key: "contactName", label: "Contact person", required: true, autoComplete: "name", maxLength: 80, half: true },
            { key: "phone", label: "Business phone", type: "tel", autoComplete: "tel", half: true },
            { key: "email", label: "Login email", type: "email", readOnly: true, help: "Email changes need re-verification and aren't available yet." },
            { key: "country", label: "Country", type: "select", options: countries, half: true },
          ]}
        />
      </Panel>

      <Panel title="Brand logo" description="Shown on your campaign cards and campaign pages.">
        <BrandLogoForm
          logoUrl={brandLogoUrl(b)}
          initials={b.brandName.slice(0, 2).toUpperCase()}
          upload={uploadBrandLogoAction}
          remove={removeBrandLogoAction}
        />
      </Panel>

      <Panel title="Appearance" description="Saved on this device.">
        <AppearanceSettings />
      </Panel>
    </div>
  );
}
