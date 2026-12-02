import { redirect } from "next/navigation";
import { getSession, roleHome } from "@/lib/session";
import type { Role } from "@/lib/auth";

// Landing spot after the email-verification link signs the user in.
export default async function Welcome() {
  const s = await getSession();
  redirect(s ? roleHome[(s.user.role ?? "creator") as Role] : "/login");
}
