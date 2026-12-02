import type { Metadata } from "next";
import { Badge, Callout, Money, PageHeader, Panel, Table, ui } from "@/components/app/ui";
import { getAllWithdrawals } from "@/lib/data";
import { requireUser } from "@/lib/session";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Withdrawal requests" };

export default async function AdminWithdrawals() {
  await requireUser("admin");
  const all = await getAllWithdrawals();
  const open = all.filter((w) => w.status === "Pending" || w.status === "Approved" || w.status === "Processing");

  return (
    <>
      <PageHeader
        title="Withdrawal requests"
        description="Pending → Approved → Processing → Paid. Every status change is written to the audit log."
      />
      <Callout>
        Mark a request Paid only after the payment provider confirms the transfer. Payment-provider integration is
        planned for Phase 3.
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
                <th>Method</th>
                <th className="r">Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {group.rows.map((w) => (
                <tr key={w.id}>
                  <td className="num">{w.reference}</td>
                  <td>{w.creator.name}</td>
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
        </Panel>
      ))}
    </>
  );
}
