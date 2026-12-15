import type { Metadata } from "next";
import { WithdrawalRequestForm } from "@/components/app/Forms";
import { ProfileForm } from "@/components/app/Settings";
import { Badge, Callout, EmptyState, Money, PageHeader, Panel, Table, ui } from "@/components/app/ui";
import { getPayoutAccount, getPlatformSettings, getWallets, getWithdrawals } from "@/lib/data";
import { formatDateTime, formatMoney } from "@/lib/format";
import { maskAccount, payoutMethods } from "@/lib/payout";
import { requireCreator } from "@/lib/session";
import { savePayoutAccountAction } from "../../actions";

export const metadata: Metadata = { title: "Withdrawals" };

export default async function Withdrawals() {
  const { user } = await requireCreator();
  const [wallets, history, account, settings] = await Promise.all([
    getWallets(user.id),
    getWithdrawals(user.id),
    getPayoutAccount(user.id),
    getPlatformSettings(),
  ]);
  const withBalance = wallets
    .filter((w) => w.available > 0)
    .map((w) => ({
      currency: w.currency,
      available: w.available,
      availableLabel: formatMoney(w.available, w.currency),
      minimum: formatMoney(settings.minWithdrawalMinor[w.currency], w.currency),
    }));

  return (
    <>
      <PageHeader
        title="Withdrawals"
        description="Our team reviews each request and sends the money to your payout account, usually within 3 working days."
      />

      <Panel title="Request a withdrawal">
        {!account ? (
          <Callout>Add a payout account below before requesting a withdrawal.</Callout>
        ) : withBalance.length === 0 ? (
          <Callout>
            No approved balance to withdraw yet. Earnings become available once they&apos;re approved.
            {wallets.some((w) => w.inFlight > 0) &&
              ` In progress: ${wallets.filter((w) => w.inFlight > 0).map((w) => formatMoney(w.inFlight, w.currency)).join(" · ")}.`}
          </Callout>
        ) : (
          <WithdrawalRequestForm wallets={withBalance} />
        )}
      </Panel>

      <Panel
        title="Payout account"
        description={
          account
            ? `Currently: ${account.method}, ${maskAccount(account.accountNumber)}. Changes apply to new requests only.`
            : "Where we send your money. Check the details carefully: payments to a wrong account can't be recovered."
        }
      >
        <ProfileForm
          action={savePayoutAccountAction}
          initial={{
            method: account?.method ?? "JazzCash",
            accountTitle: account?.accountTitle ?? "",
            accountNumber: account?.accountNumber ?? "",
            bankName: account?.bankName ?? "",
          }}
          fields={[
            { key: "method", label: "Method", type: "select", options: [...payoutMethods], required: true, half: true },
            { key: "accountTitle", label: "Account title", required: true, maxLength: 80, half: true, help: "The name exactly as it appears on the account." },
            { key: "accountNumber", label: "Account number", required: true, maxLength: 40, half: true, help: "Mobile number (03…) for JazzCash/Easypaisa, IBAN for banks." },
            { key: "bankName", label: "Bank name", maxLength: 80, half: true, help: "Only for bank transfers." },
          ]}
        />
      </Panel>

      <Panel title="History" flush>
        {history.length === 0 ? (
          <EmptyState title="No withdrawals yet" body="Requests you make will appear here with their status." />
        ) : (
          <Table caption="Withdrawal history">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Requested</th>
                <th>Method</th>
                <th className="r">Amount</th>
                <th>Status</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {history.map((w) => (
                <tr key={w.id}>
                  <td className="num">{w.reference}</td>
                  <td className={ui.cellMeta}>{formatDateTime(w.requestedAt)}</td>
                  <td>{w.method}</td>
                  <td className="r">
                    <Money minor={w.amountMinor} currency={w.currency} />
                  </td>
                  <td>
                    <Badge status={w.status} />
                  </td>
                  <td className={ui.cellMeta}>{w.adminNote ?? ""}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Panel>
    </>
  );
}
