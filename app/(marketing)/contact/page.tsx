import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import { PageIntro } from "@/components/Sections";
import { contactEmail } from "@/lib/site";
import styles from "../subpage.module.css";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions about campaigns, accounts or payouts? Send the Nocturne Media team a message.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <PageIntro
        title="Talk to us."
        dim="We reply by email."
        lede="Planning a campaign, or have a question about your account? Send us a message and we'll reply by email."
      />
      <section className="section">
        <div className={`container ${styles.twoCol}`}>
          <div>
            <h2 className="h2">Prefer email?</h2>
            <p className="lede">
              Write to{" "}
              <a href={`mailto:${contactEmail}`} className="text-link">
                {contactEmail}
              </a>
              . For account or payout questions, include the email address you registered with.
            </p>
          </div>
          <ContactForm />
        </div>
      </section>
    </>
  );
}
