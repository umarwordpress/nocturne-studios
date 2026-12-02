import type { Metadata } from "next";
import Link from "next/link";
import AuthFrame from "@/components/app/AuthFrame";
import { ResetForm } from "@/components/app/AuthForms";
import { resetPasswordAction } from "../actions";

export const metadata: Metadata = { title: "Set a new password" };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string; error?: string }> }) {
  const { token, error } = await searchParams;
  if (!token || error) {
    return (
      <AuthFrame title="Link expired" lede="This reset link is invalid or has expired." footer={<Link href="/forgot-password">Request a new link</Link>}>
        <></>
      </AuthFrame>
    );
  }
  return (
    <AuthFrame title="Set a new password">
      <ResetForm action={resetPasswordAction} token={token} />
    </AuthFrame>
  );
}
