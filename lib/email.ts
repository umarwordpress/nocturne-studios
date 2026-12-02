import "server-only";
import nodemailer from "nodemailer";

const from = process.env.MAIL_FROM ?? "Nocturne Media <no-reply@nocturnemedia.net>";
// SMTP_URL like smtps://user:pass@smtp.example.com:465 — works with any provider (Resend, SES, Postmark, Gmail…).
const transport = process.env.SMTP_URL ? nodemailer.createTransport(process.env.SMTP_URL) : null;

export async function sendMail(to: string, subject: string, text: string) {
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
