import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import AuthFrame from "@/components/app/AuthFrame";
import { RegisterForm } from "@/components/app/AuthForms";
import { getSession, roleHome } from "@/lib/session";
import type { Role } from "@/lib/auth";
import { signUpAction } from "../actions";

export const metadata: Metadata = { title: "Create an account" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ role?: string }> }) {
  const s = await getSession();
  if (s) redirect(roleHome[(s.user.role ?? "creator") as Role]);
  const { role } = await searchParams;
  return (
    <AuthFrame
      title="Get started"
      lede="Create your Nocturne Media account."
      footer={
        <>
          Already have an account? <Link href="/login">Log in</Link>
        </>
      }
    >
      <RegisterForm action={signUpAction} initialRole={role === "brand" ? "brand" : "creator"} />
    </AuthFrame>
  );
}
