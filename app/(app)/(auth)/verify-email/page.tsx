import type { Metadata } from "next";
import Link from "next/link";
import AuthFrame from "@/components/app/AuthFrame";

export const metadata: Metadata = { title: "Check your email" };

export default function VerifyEmailPage() {
  return (
    <AuthFrame
      title="Check your email"
      lede="We've sent you a link to confirm your email. Open it on this device to finish setting up your account. The link expires in 24 hours."
      footer={
        <>
          Didn&apos;t get it? Check spam, or <Link href="/login">log in</Link> to have a new link sent.
        </>
      }
    >
      <></>
    </AuthFrame>
  );
}
