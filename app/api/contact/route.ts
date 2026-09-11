import { NextResponse } from "next/server";
import { validateContact, type ContactPayload } from "@/lib/contact-schema";

export async function POST(request: Request) {
  let body: Partial<ContactPayload>;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Malformed request body." }, { status: 400 });
  }

  const errors = validateContact(body);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json(
      { ok: false, message: "Please check the highlighted fields.", errors },
      { status: 422 },
    );
  }

  // Nothing is persisted yet — wire this up to your email provider, CRM, or
  // database. Logged server-side so submissions are at least visible in dev.
  console.info("[contact] new enquiry", {
    name: `${body.firstName} ${body.lastName}`,
    email: body.email,
    company: body.company || "—",
    service: body.service,
    budget: body.budget || "—",
    receivedAt: new Date().toISOString(),
  });

  return NextResponse.json({
    ok: true,
    message: "Thanks — we'll get back to you within 48 hours.",
  });
}
