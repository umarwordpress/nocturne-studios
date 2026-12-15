import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icons";
import { EmptyState, Money, PageHeader, Panel, Segmented, Table, ui } from "@/components/app/ui";
import { getCreatorSubmissions, getWallets, getWithdrawals } from "@/lib/data";
import { requireCreator } from "@/lib/session";
import { formatDateTime, formatMoney, formatNumber, formatRate } from "@/lib/format";

export const metadata: Metadata = { title: "Earnings" };

const tabs = ["estimated", "pending", "approved", "paid"] as const;
type Tab = (typeof tabs)[number];
const tabLabel: Record<Tab, string> = { estimated: "Estimated", pending: "Pending", approved: "Approved", paid: "Paid out" };
const tabStatus: Record<Exclude<Tab, "paid">, string> = { estimated: "Estimated", pending: "Pending", approved: "Approved" };

export default async function Earnings({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab: raw } = await searchParams;
  const tab: Tab = tabs.includes(raw as Tab) ? (raw as Tab) : "estimated";
  const { user } = await requireCreator();
  const [wallets, subs, withdrawals] = await Promise.all([
    getWallets(user.id),
    getCreatorSubmissions(user.id),
    getWithdrawals(user.id),
  ]);
  const entries = subs.filter((e) => e.earningStatus !== "Rejected");
  const paid = withdrawals.filter((w) => w.status === "Paid");
  // An adjusted earning is approved at the amount the admin set.
  const inTab = (e: (typeof entries)[number], t: Exclude<Tab, "paid">) =>
    e.earningStatus === tabStatus[t] || (t === "approved" && e.earningStatus === "Adjusted");
  const count = (t: Tab) => (t === "paid" ? paid.length : entries.filter((e) => inTab(e, t)).length);
  const rows = tab === "paid" ? [] : entries.filter((e) => inTab(e, tab));

  return (
    <>
      <PageHeader title="Earnings" description="Each currency has its own balance. Only the available balance can be withdrawn." />

      {wallets.map((w) => (
        <div key={w.currency} className={ui.cardGrid}>
          <section className={`${ui.card} ${ui.balance}`}>
            <div>
              <p className={ui.cardLabel}>
                Available balance · {w.currency}
                <span title="Approved earnings minus withdrawals paid or in progress">
                  <Icon name="info" size={14} />
                </span>
              </p>
              <p className={`${ui.balanceValue} num`}>{formatMoney(w.available, w.currency)}</p>
              <Link href="/creator/withdrawals" className="btn btn-primary" style={{ marginTop: 12, minHeight: 40 }}>
                Withdraw
              </Link>
            </div>
            <span className={ui.balanceIcon} aria-hidden="true">
              {w.currency === "USD" ? "$" : "₨"}
            </span>
          </section>
          <section className={`${ui.card} ${ui.cardEnd}`}>
            <p className={ui.cardLabel}>Estimated + pending</p>
            <p className={`${ui.balanceValue} num`} style={{ fontSize: "1.5rem" }}>
              {formatMoney(w.estimated + w.pending, w.currency)}
            </p>
          </section>
          <section className={`${ui.card} ${ui.cardEnd}`}>
            <p className={ui.cardLabel}>Lifetime approved</p>
            <p className={`${ui.balanceValue} num`} style={{ fontSize: "1.5rem" }}>
              {formatMoney(w.approved, w.currency)}
            </p>
          </section>
        </div>
      ))}

      <Segmented
        label="Earnings by status"
        current={tab}
        items={tabs.map((t) => ({ key: t, label: tabLabel[t], href: `?tab=${t}`, count: count(t) }))}
      />

      <Panel flush>
        {tab === "paid" ? (
          paid.length ? (
            <Table caption="Paid out">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Requested</th>
                  <th>Method</th>
                  <th className="r">Amount</th>
                </tr>
              </thead>
              <tbody>
                {paid.map((w) => (
                  <tr key={w.id}>
                    <td className="num">{w.reference}</td>
                    <td className={ui.cellMeta}>{formatDateTime(w.requestedAt)}</td>
                    <td>{w.method}</td>
                    <td className="r">
                      <Money minor={w.amountMinor} currency={w.currency} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <EmptyState title="Nothing paid out yet" body="Withdrawals appear here once the payment is confirmed." />
          )
        ) : rows.length ? (
          <Table caption={`${tabLabel[tab]} earnings`}>
            <thead>
              <tr>
                <th>Video</th>
                <th>Rate</th>
                <th className="r">Eligible views</th>
                <th className="r">Amount</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => (
                <tr key={e.id}>
                  <td className="wrap">
                    <span className={ui.cellTitle}>{e.title}</span>
                    <span className={ui.cellMeta}>{e.campaign.title}</span>
                  </td>
                  <td className={ui.cellMeta}>{formatRate(e.campaign.rateMinor, e.currency)}</td>
                  <td className="r num">{formatNumber(e.eligible)}</td>
                  <td className="r">
                    <Money minor={e.earningMinor} currency={e.currency} />
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <EmptyState
            title={`No ${tabLabel[tab].toLowerCase()} earnings`}
            body="Submit videos to campaigns and start earning."
            action={<Link href="/creator/campaigns" className="btn btn-secondary">Browse campaigns</Link>}
          />
        )}
      </Panel>
    </>
  );
}
