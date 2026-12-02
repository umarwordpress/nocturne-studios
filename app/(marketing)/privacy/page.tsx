import type { Metadata } from "next";
import { PageIntro } from "@/components/Sections";
import { contactEmail } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What personal data Nocturne Media collects, why, and how it is protected.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <>
      <PageIntro title="Privacy Policy." lede="What we collect, why we collect it and how we keep it safe." />
      <section className="section">
        <div className="container prose">
          <p className="notice">
            <strong>Draft.</strong> This page outlines the intended policy and must be reviewed by a
            qualified lawyer before launch.
          </p>

          <h2>What we collect</h2>
          <ul>
            <li>Account details: name, email address, country, and phone number where required.</li>
            <li>Brand details: company name, website, contact person and billing information.</li>
            <li>
              Connected social accounts: the platform account ID, the permissions you granted and
              access tokens. We never collect your social media passwords.
            </li>
            <li>Video metrics retrieved from platform APIs for videos you submit to campaigns.</li>
            <li>Payout details needed to process withdrawals.</li>
            <li>Messages you send us through the contact form.</li>
          </ul>

          <h2>How we use it</h2>
          <p>
            To run your account, measure campaign performance, calculate and pay earnings, prevent
            fraud, meet legal obligations and reply to your enquiries.
          </p>

          <h2>How we protect it</h2>
          <p>
            Access tokens and payout details are encrypted and stored only on our servers. They are
            never sent to your browser. Access to personal data is limited to staff who need it, and
            sensitive actions are recorded in an audit log.
          </p>

          <h2>Sharing</h2>
          <p>
            Brands see the public details of creators who join their campaigns and the performance
            of submitted videos. We share data with service providers, such as hosting, email and
            payment providers, only as needed to run the service. We do not sell personal data.
          </p>

          <h2>Your choices</h2>
          <p>
            You can disconnect a social account at any time, and ask us to access, correct or delete
            your data by writing to{" "}
            <a href={`mailto:${contactEmail}`} className="text-link">{contactEmail}</a>.
          </p>
        </div>
      </section>
    </>
  );
}
