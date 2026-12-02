import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import AuthFrame from "@/components/app/AuthFrame";
import { LoginForm } from "@/components/app/AuthForms";
import { getSession, roleHome } from "@/lib/session";
import type { Role } from "@/lib/auth";
import { signInAction } from "../actions";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; reset?: string }> }) {
  const s = await getSession();
  if (s) redirect(roleHome[(s.user.role ?? "creator") as Role]);
  const { next, reset } = await searchParams;
  return (
    <AuthFrame
      title="Welcome back"
      lede="Log in to your creator or brand workspace."
      footer={
        <>
          New to Nocturne? <Link href="/register">Create an account</Link>
        </>
      }
    >
      <LoginForm action={signInAction} next={next} notice={reset ? "Password updated. Log in with your new password." : undefined} />
    </AuthFrame>
  );
}
