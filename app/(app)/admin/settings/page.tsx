import type { Metadata } from "next";
import { AppearanceSettings, ProfileForm } from "@/components/app/Settings";
import { PageHeader, Panel } from "@/components/app/ui";
import s from "@/components/app/settings-layout.module.css";
import { getPlatformSettings } from "@/lib/data";
import { requireUser } from "@/lib/session";
import { updateAdminProfileAction, updatePlatformSettingsAction } from "../../actions";

const major = (minor: number) => (minor / 100).toFixed(2).replace(/\.00$/, "");

export const metadata: Metadata = { title: "Profile & settings" };

export default async function AdminSettings() {
  const admin = await requireUser("admin");
  const settings = await getPlatformSettings();
  return (
    <div className={s.page}>
      <PageHeader title="Profile & settings" description="Your admin profile, platform rules and appearance." />
      <Panel title="Profile">
        <ProfileForm
          action={updateAdminProfileAction}
          verifiedEmail={admin.emailVerified}
          initial={{ fullName: admin.name, email: admin.email }}
          fields={[
            { key: "fullName", label: "Full name", required: true, autoComplete: "name", maxLength: 80 },
            { key: "email", label: "Email", type: "email", readOnly: true, help: "Admin accounts are created with scripts/make-admin." },
          ]}
        />
      </Panel>
      <Panel title="Platform rules" description="Apply to new campaigns and new withdrawal requests. Changes are audit-logged.">
        <ProfileForm
          action={updatePlatformSettingsAction}
          initial={{
            minUsd: major(settings.minWithdrawalMinor.USD),
            minPkr: major(settings.minWithdrawalMinor.PKR),
            minDays: String(settings.minDays),
            maxDays: String(settings.maxDays),
          }}
          fields={[
            { key: "minUsd", label: "Minimum withdrawal (USD)", half: true, help: "e.g. 10" },
            { key: "minPkr", label: "Minimum withdrawal (PKR)", half: true, help: "e.g. 2000" },
            { key: "minDays", label: "Shortest campaign (days)", half: true },
            { key: "maxDays", label: "Longest campaign (days)", half: true },
          ]}
        />
      </Panel>
      <Panel title="Appearance" description="Saved on this device.">
        <AppearanceSettings />
      </Panel>
    </div>
  );
}
