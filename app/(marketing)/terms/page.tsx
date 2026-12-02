import type { Metadata } from "next";
import { PageIntro } from "@/components/Sections";
import { contactEmail } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms that apply to creators and brands using Nocturne Media.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <>
      <PageIntro title="Terms of Service." lede="The rules for using Nocturne Media as a creator or a brand." />
      <section className="section">
        <div className="container prose">
          <p className="notice">
            <strong>Draft.</strong> This page outlines the intended terms and must be reviewed by a
            qualified lawyer before launch. It is not yet a binding agreement.
          </p>

          <h2>1. Accounts</h2>
          <p>
            You must give accurate information when you register and keep your login details
            secure. Each account is either a creator or a brand account. We may verify your
            identity or business before you can run campaigns or withdraw earnings.
          </p>

          <h2>2. Campaigns</h2>
          <p>
            Brands set each campaign&apos;s budget, reward rate, eligible platforms, content
            guidelines, dates and caps. Campaigns are reviewed before going live and may be paused
            or closed if they break these terms.
          </p>

          <h2>3. Creator submissions</h2>
          <ul>
            <li>Content must follow the campaign brief and the rules of the platform it is posted on.</li>
            <li>You may only submit videos published on accounts you own and have connected.</li>
            <li>Each video can be submitted to a campaign once.</li>
            <li>Submissions may be rejected; the reason will be shown.</li>
          </ul>

          <h2>4. Measurement and earnings</h2>
          <p>
            Views are measured through official platform APIs. Only views that meet the
            campaign&apos;s eligibility rules count toward earnings. Estimated and pending earnings
            are not withdrawable. Earnings may be adjusted or rejected for invalid traffic, rule
            violations or corrections reported by a platform.
          </p>

          <h2>5. Withdrawals</h2>
          <p>
            Approved balances can be withdrawn above the minimum threshold, using a supported payout
            method. Fees and processing times are shown before you submit a request. A withdrawal is
            marked paid only after the payment is confirmed.
          </p>

          <h2>6. Prohibited activity</h2>
          <p>
            Buying views, using bots, misrepresenting ownership of an account or otherwise
            manipulating metrics is prohibited and may result in forfeited earnings and account
            closure.
          </p>

          <h2>7. Contact</h2>
          <p>
            Questions about these terms: <a href={`mailto:${contactEmail}`} className="text-link">{contactEmail}</a>.
          </p>
        </div>
      </section>
    </>
  );
}
