import { Fragment } from "react";
import type { Metadata } from "next";
import { WithdrawalAdminActions } from "@/components/app/Forms";
import {
  Badge,
  Callout,
  Money,
  PageHeader,
  Panel,
  Table,
  ui,
} from "@/components/app/ui";
import { getAllWithdrawals } from "@/lib/data";
import { requireUser } from "@/lib/session";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Withdrawal requests" };

export default async function AdminWithdrawals() {
  await requireUser("admin");
  const all = await getAllWithdrawals();
  const open = all.filter(
    (w) =>
      w.status === "Pending" ||
      w.status === "Approved" ||
      w.status === "Processing",
  );

  return (
    <>
      <PageHeader
        title="Withdrawal requests"
        description="Pending → Approved → Paid. Every status change is written to the audit log."
      />
      <Callout>
        Payouts are manual: approve, send the money from the bank or wallet app
        to the account shown, then mark it Paid with the transfer ID. Rejecting
        returns the amount to the creator&apos;s balance.
      </Callout>

      {[
        { title: `Open (${open.length})`, rows: open },
        { title: "History", rows: all.filter((w) => !open.includes(w)) },
      ].map((group) => (
        <Panel key={group.title} title={group.title} flush>
          <Table caption={group.title}>
            <thead>
              <tr>
                <th>Reference</th>
                <th>Creator</th>
                <th>Requested</th>
                <th>Pay to</th>
                <th className="r">Amount</th>
                <th>Status</th>
                {group.rows !== open && <th>Note</th>}
              </tr>
            </thead>
            <tbody>
              {group.rows.map((w) => (
                <Fragment key={w.id}>
                  <tr>
                    <td className="num">{w.reference}</td>
                    <td>{w.creator.name}</td>
                    <td className={ui.cellMeta}>
                      {formatDateTime(w.requestedAt)}
                    </td>
                    <td>
                      {w.payout ? (
                        <>
                          {w.payout.method}
                          {w.payout.bankName ? ` · ${w.payout.bankName}` : ""}
                          <div className={ui.cellMeta}>
                            {w.payout.accountTitle} ·{" "}
                            <span className="num">
                              {w.payout.accountNumber}
                            </span>
                          </div>
                        </>
                      ) : (
                        w.method
                      )}
                    </td>
                    <td className="r">
                      <Money minor={w.amountMinor} currency={w.currency} />
                    </td>
                    <td>
                      <Badge status={w.status} />
                    </td>
                    {group.rows !== open && (
                      <td className={ui.cellMeta}>{w.adminNote ?? ""}</td>
                    )}
                  </tr>
                  {group.rows === open && (
                    // Actions get their own row: the reject/paid note field doesn't fit in a table cell.
                    <tr>
                      <td colSpan={6}>
                        <WithdrawalAdminActions
                          withdrawalId={w.id}
                          status={w.status}
                          subject={w.reference}
                        />
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </Table>
        </Panel>
      ))}
    </>
  );
}
