import { Fragment } from "react";
import type { Metadata } from "next";
import { EarningReview } from "@/components/app/Forms";
import { Callout, EmptyState, Money, PageHeader, Panel, Table, ui } from "@/components/app/ui";
import { getEarningsQueue } from "@/lib/data";
import { formatNumber } from "@/lib/format";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Earnings review" };

export default async function AdminEarnings() {
  await requireUser("admin");
  const queue = await getEarningsQueue();

  return (
    <>
      <PageHeader
        title="Earnings review"
        description="Videos from ended campaigns. An approved or adjusted amount is frozen and becomes withdrawable."
      />
      <Callout>
        Approve pays the calculated amount. Adjust sets another amount (for example after removing suspicious views).
        Reject pays nothing. A campaign can&apos;t pay out more than its budget, and every decision is written to the audit log.
      </Callout>

      {queue.length === 0 ? (
        <Panel>
          <EmptyState title="Nothing to review" body="Earnings appear here once a campaign ends." />
        </Panel>
      ) : (
        <Panel title={`Waiting (${queue.length})`} flush>
          <Table caption="Earnings waiting for review">
            <thead>
              <tr>
                <th>Creator</th>
                <th>Campaign</th>
                <th>Video</th>
                <th className="r">Eligible views</th>
                <th className="r">Calculated</th>
                <th className="r">Budget left</th>
              </tr>
            </thead>
            <tbody>
              {queue.map((s) => (
                <Fragment key={s.id}>
                  <tr>
                    <td>{s.creator.name}</td>
                    <td>{s.campaign.title}</td>
                    <td>
                      <a href={s.url} target="_blank" rel="noreferrer">
                        {s.platform} ↗
                      </a>
                      {!s.sync.ok && <div className={ui.cellError}>{s.sync.error ?? "Sync problem"}</div>}
                      {s.pendingReports > 0 && (
                        <div className={ui.cellError}>{s.pendingReports} view report(s) waiting in Views</div>
                      )}
                    </td>
                    <td className="r num">{formatNumber(s.eligible)}</td>
                    <td className="r">
                      <Money minor={s.calculatedMinor} currency={s.currency} />
                    </td>
                    <td className="r">
                      <Money minor={s.budgetLeft} currency={s.currency} />
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={6}>
                      <EarningReview submissionId={s.id} amountLabel={s.currency} />
                    </td>
                  </tr>
                </Fragment>
              ))}
            </tbody>
          </Table>
        </Panel>
      )}
    </>
  );
}
