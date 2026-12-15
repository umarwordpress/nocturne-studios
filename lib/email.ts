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

type Action = { label: string; url: string };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://nocturnemedia.net").replace(/\/$/, "");

/** One layout for every email: logo, message, optional button, footer. Tables + inline styles for mail clients. */
export function renderEmail(text: string, action?: Action) {
  const font = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
  const paras = text
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 16px;font:15px/1.6 ${font};color:#1d1d1f">${esc(p).replace(/\n/g, "<br>")}</p>`)
    .join("");
  const button = action
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px"><tr><td style="border-radius:10px;background:#0b6fb3">
<a href="${esc(action.url)}" style="display:inline-block;padding:12px 22px;font:600 15px ${font};color:#ffffff;text-decoration:none;border-radius:10px">${esc(action.label)}</a></td></tr></table>
<p style="margin:0;font:13px/1.5 ${font};color:#6e6e73">If the button doesn't work, paste this link into your browser:<br><a href="${esc(action.url)}" style="color:#0b6fb3;word-break:break-all">${esc(action.url)}</a></p>`
    : "";
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background:#f5f5f7">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f7"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td style="padding:0 4px 20px"><a href="${siteUrl}" style="text-decoration:none"><table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td><img src="${siteUrl}/email-logo.png" width="36" height="36" alt="" style="display:block;border:0;border-radius:9px"></td>
<td style="padding-left:10px;font:600 17px ${font};color:#030303">Nocturne<span style="color:#6e6e73;font-weight:400"> Media</span></td>
</tr></table></a></td></tr>
<tr><td style="background:#ffffff;border:1px solid #e5e5ea;border-radius:16px;padding:32px 28px">${paras}${button}</td></tr>
<tr><td style="padding:20px 4px;font:12px/1.5 ${font};color:#8e8e93">Nocturne Media · Paid views for creators, measured campaigns for brands<br>
<a href="${siteUrl}" style="color:#8e8e93">nocturnemedia.net</a> · <a href="${siteUrl}/privacy" style="color:#8e8e93">Privacy</a> · <a href="${siteUrl}/terms" style="color:#8e8e93">Terms</a></td></tr>
</table></td></tr></table></body></html>`;
}

export async function sendMail(to: string, subject: string, text: string, action?: Action) {
  const plain = action ? `${text}\n\n${action.label}: ${action.url}` : text;
  const transport = getTransport();
  if (!transport) {
    if (process.env.NODE_ENV === "production") {
      // Never pretend an email went out: a user would wait forever for a link.
      throw new Error("SMTP_URL is not set; cannot send email in production.");
    }
    console.info(`\n[email:dev] To: ${to}\nSubject: ${subject}\n\n${plain}\n`);
    return;
  }
  await transport.sendMail({ from, to, subject, text: plain, html: renderEmail(text, action) });
}

/**
 * Emails a user about something that already happened, after the response is sent.
 * A mail failure is logged, never thrown: the change it reports is already saved.
 */
export function notify(userId: string, subject: string, text: string) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  after(async () => {
    try {
      const u = await db.query.user.findFirst({ where: eq(schema.user.id, userId), columns: { email: true } });
      if (u) await sendMail(u.email, subject, text, appUrl ? { label: "Open Nocturne Media", url: `${appUrl}/login` } : undefined);
    } catch (e) {
      console.error(`[email] notify ${userId} failed:`, e);
    }
  });
}
