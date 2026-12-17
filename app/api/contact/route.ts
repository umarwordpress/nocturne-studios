import { NextResponse } from "next/server";
import { validateContact, type ContactPayload } from "@/lib/contact-schema";

/**
 * Validates the enquiry and forwards it as JSON to CRM_WEBHOOK_URL.
 * If the webhook fails, the visitor gets an error, so a lead is never silently dropped.
 */
export async function POST(request: Request) {
  let body: Partial<ContactPayload>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Malformed request body." }, { status: 400 });
  }

  // Honeypot: the "website" field is hidden from people, so only bots fill it.
  if ((body as { website?: unknown }).website) return ok();

  const errors = validateContact(body);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json(
      { ok: false, message: "Please check the highlighted fields.", errors },
      { status: 422 },
    );
  }

  const lead = {
    name: body.name!.trim(),
    email: body.email!.trim(),
    role: body.role!.trim(),
    company: body.company?.trim() ?? "",
    message: body.message!.trim(),
    source: "nocturnemedia.net/contact",
    submittedAt: new Date().toISOString(),
  };

  const webhook = process.env.CRM_WEBHOOK_URL;
  if (!webhook) {
    if (process.env.NODE_ENV === "production") {
      console.error("[contact] CRM_WEBHOOK_URL is not set; enquiry not delivered");
      return unavailable();
    }
    console.info("[contact] CRM_WEBHOOK_URL not set, logging enquiry instead", lead);
    return ok();
  }

  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.CRM_WEBHOOK_SECRET && {
          Authorization: `Bearer ${process.env.CRM_WEBHOOK_SECRET}`,
        }),
      },
      body: JSON.stringify(lead),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error("[contact] CRM webhook responded", res.status);
      return unavailable();
    }
  } catch (err) {
    console.error("[contact] CRM webhook request failed", err);
    return unavailable();
  }

  return ok();
}

const ok = () =>
  NextResponse.json({ ok: true, message: "Thanks. We've received your message and will reply by email." });

const unavailable = () =>
  NextResponse.json(
    { ok: false, message: "We couldn't send your message just now. Please try again or email us directly." },
    { status: 502 },
  );
