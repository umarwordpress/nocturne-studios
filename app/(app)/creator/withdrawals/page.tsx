import type { Metadata } from "next";
import { Badge, Callout, EmptyState, Money, PageHeader, Panel, Table, ui } from "@/components/app/ui";
import { getWallets, getWithdrawals, MIN_WITHDRAWAL_MINOR } from "@/lib/data";
import { formatMoney } from "@/lib/format";
import { requireCreator } from "@/lib/session";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Withdrawals" };

export default async function Withdrawals() {
  const { user } = await requireCreator();
  const [wallets, history] = await Promise.all([getWallets(user.id), getWithdrawals(user.id)]);

  return (
    <>
      <PageHeader
        title="Withdrawals"
        description="A withdrawal is marked Paid only after the payment provider confirms it."
      />

      <Callout>
        <strong>Withdrawals open once payout methods are set up.</strong> You&apos;ll add a verified bank account or
        wallet, then request any available balance above{" "}
        {formatMoney(MIN_WITHDRAWAL_MINOR.USD, "USD")} / {formatMoney(MIN_WITHDRAWAL_MINOR.PKR, "PKR")}.
        {wallets.length > 0 &&
          ` Available now: ${wallets.map((w) => formatMoney(w.available, w.currency)).join(" · ")}.`}
      </Callout>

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
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Panel>
    </>
  );
}
