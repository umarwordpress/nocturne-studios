import type { Metadata } from "next";
import { countries, DEFAULT_COUNTRY } from "@/lib/campaign-schema";
import { AppearanceSettings, ProfileForm } from "@/components/app/Settings";
import { PageHeader, Panel } from "@/components/app/ui";
import s from "@/components/app/settings-layout.module.css";
import { getCreatorSettings } from "@/lib/data";
import { requireCreator } from "@/lib/session";
import { updateCreatorProfileAction } from "../../actions";

export const metadata: Metadata = { title: "Profile & settings" };


export default async function CreatorSettings() {
  const { user } = await requireCreator();
  const { u, p } = await getCreatorSettings(user.id);
  return (
    <div className={s.page}>
      <PageHeader title="Profile & settings" description="How brands see you, and how the workspace looks." />

      <Panel title="Profile" description="Your display name appears on campaigns you join.">
        <ProfileForm
          action={updateCreatorProfileAction}
          verifiedEmail={u.emailVerified}
          initial={{
            fullName: u.name,
            displayName: p.displayName,
            email: u.email,
            phone: p.phone ?? "",
            country: p.country ?? DEFAULT_COUNTRY,
            currency: p.currency,
            bio: p.bio ?? "",
          }}
          fields={[
            { key: "fullName", label: "Full name", required: true, autoComplete: "name", maxLength: 80, half: true },
            { key: "displayName", label: "Display name", required: true, maxLength: 60, half: true, help: "Usually your channel name." },
            { key: "email", label: "Email", type: "email", readOnly: true, help: "Email changes need re-verification and aren't available yet." },
            { key: "phone", label: "Phone", type: "tel", autoComplete: "tel", half: true },
            { key: "country", label: "Country", type: "select", options: countries, half: true, help: "Some campaigns pay a different rate per country." },
            { key: "currency", label: "Preferred display currency", type: "select", options: ["PKR", "USD"], half: true, help: "Campaign earnings always stay in the campaign's own currency." },
            { key: "bio", label: "Short bio", type: "textarea", maxLength: 160 },
          ]}
        />
      </Panel>

      <Panel title="Appearance" description="Saved on this device.">
        <AppearanceSettings />
      </Panel>
    </div>
  );
}
