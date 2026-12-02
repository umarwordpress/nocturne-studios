import type { Metadata } from "next";
import { AppearanceSettings, ProfileForm } from "@/components/app/Settings";
import { PageHeader, Panel } from "@/components/app/ui";
import s from "@/components/app/settings-layout.module.css";
import { requireUser } from "@/lib/session";
import { updateAdminProfileAction } from "../../actions";

export const metadata: Metadata = { title: "Profile & settings" };

export default async function AdminSettings() {
  const admin = await requireUser("admin");
  return (
    <div className={s.page}>
      <PageHeader title="Profile & settings" description="Your admin profile and appearance." />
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
      <Panel title="Appearance" description="Saved on this device.">
        <AppearanceSettings />
      </Panel>
    </div>
  );
}
