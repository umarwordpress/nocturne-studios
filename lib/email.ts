import "server-only";
import nodemailer from "nodemailer";
import { after } from "next/server";
import { eq } from "drizzle-orm";
import { db, schema } from "./db";

const from = process.env.MAIL_FROM ?? "Nocturne Media <no-reply@nocturnemedia.net>";
// SMTP_URL like smtps://user:pass@smtp.example.com:465 — works with any provider (Resend, SES, Postmark, Gmail…).
// Tolerates stray spaces or quotes from a pasted env value.
const smtpUrl = process.env.SMTP_URL?.trim().replace(/^(["'])(.*)\1$/, "$2") || null;
let transport: ReturnType<typeof nodemailer.createTransport> | null | undefined;

// Created on first send, not at import: a bad SMTP_URL must not break `next build`.
function getTransport() {
  if (transport === undefined) {
    if (smtpUrl && !/^smtps?:\/\//i.test(smtpUrl)) {
      throw new Error("SMTP_URL must look like smtps://USER:PASSWORD@HOST:465");
    }
    transport = smtpUrl ? nodemailer.createTransport(smtpUrl) : null;
  }
  return transport;
}

export async function sendMail(to: string, subject: string, text: string) {
  const transport = getTransport();
  if (!transport) {
    if (process.env.NODE_ENV === "production") {
      // Never pretend an email went out: a user would wait forever for a link.
      throw new Error("SMTP_URL is not set; cannot send email in production.");
    }
    console.info(`\n[email:dev] To: ${to}\nSubject: ${subject}\n\n${text}\n`);
    return;
  }
  await transport.sendMail({ from, to, subject, text });
}

/**
 * Emails a user about something that already happened, after the response is sent.
 * A mail failure is logged, never thrown: the change it reports is already saved.
 */
export function notify(userId: string, subject: string, text: string) {
  after(async () => {
    try {
      const u = await db.query.user.findFirst({ where: eq(schema.user.id, userId), columns: { email: true } });
      if (u) await sendMail(u.email, subject, `${text}\n\n${process.env.NEXT_PUBLIC_APP_URL ?? ""}\n`);
    } catch (e) {
      console.error(`[email] notify ${userId} failed:`, e);
    }
  });
}
