import type { Metadata } from "next";
import Link from "next/link";
import AuthFrame from "@/components/app/AuthFrame";
import { ForgotForm } from "@/components/app/AuthForms";
import { forgotPasswordAction } from "../actions";

export const metadata: Metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  return (
    <AuthFrame
      title="Reset your password"
      lede="Enter your email and we'll send you a link to set a new password."
      footer={<Link href="/login">Back to log in</Link>}
    >
      <ForgotForm action={forgotPasswordAction} />
    </AuthFrame>
  );
}
