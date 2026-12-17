import type { Metadata } from "next";
import { ReviewActions } from "@/components/app/Forms";
import { Badge, EmptyState, PageHeader, Panel, Table, ui } from "@/components/app/ui";
import { getAdminUsers } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { reviewBrandAction } from "../../actions";

export const metadata: Metadata = { title: "Users" };

export default async function AdminUsers() {
  await requireUser("admin");
  const { brands, creators } = await getAdminUsers();
  const pending = brands.filter((b) => b.verification === "Pending");

  return (
    <>
      <PageHeader title="Users" description="Brands waiting for verification, and every brand and creator account." />

      <Panel title={`Brands to verify (${pending.length})`}>
        {pending.length === 0 ? (
          <EmptyState title="Nothing to verify" body="Brands appear here after sign-up and after a rejected brand updates its profile." />
        ) : (
          pending.map((b) => (
            <div key={b.id} style={{ paddingBlock: 12, borderBottom: "1px solid var(--border)" }}>
              <dl className={ui.kv}>
                <dt>Brand</dt>
                <dd><strong>{b.brandName}</strong></dd>
                <dt>Legal name</dt>
                <dd>{b.legalName ?? "Not given"}</dd>
                <dt>Website</dt>
                <dd>
                  {b.website ? (
                    <a href={b.website} target="_blank" rel="noreferrer">
                      {b.website} ↗
                    </a>
                  ) : (
                    "Not given"
                  )}
                </dd>
                <dt>Contact</dt>
                <dd>
                  {b.contactName ?? "—"} · {b.email}
                  {b.phone ? ` · ${b.phone}` : ""}
                  {!b.emailVerified && <div className={ui.cellError}>Email not verified</div>}
                </dd>
                <dt>Country</dt>
                <dd>{b.country ?? "—"}</dd>
              </dl>
              <ReviewActions entityId={b.id} subject={b.brandName} action={reviewBrandAction} idName="brandId" />
            </div>
          ))
        )}
      </Panel>

      <Panel title={`Brands (${brands.length})`} flush>
        <Table caption="All brands">
          <thead>
            <tr>
              <th>Brand</th>
              <th>Owner email</th>
              <th>Joined</th>
              <th className="r">Campaigns</th>
              <th>Verification</th>
            </tr>
          </thead>
          <tbody>
            {brands.map((b) => (
              <tr key={b.id}>
                <td>{b.brandName}</td>
                <td>{b.email}</td>
                <td className={ui.cellMeta}>{formatDate(b.createdAt.toISOString())}</td>
                <td className="r num">{b.campaigns}</td>
                <td>
                  <Badge status={b.verification === "Verified" ? "Approved" : b.verification} />
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Panel>

      <Panel title={`Creators (${creators.length})`} flush>
        <Table caption="All creators">
          <thead>
            <tr>
              <th>Creator</th>
              <th>Email</th>
              <th>Country</th>
              <th>Joined</th>
              <th className="r">Videos</th>
            </tr>
          </thead>
          <tbody>
            {creators.map((c) => (
              <tr key={c.id}>
                <td>
                  {c.name}
                  {c.p?.displayName && <div className={ui.cellMeta}>{c.p.displayName}</div>}
                </td>
                <td>
                  {c.email}
                  {!c.emailVerified && <div className={ui.cellError}>Not verified</div>}
                </td>
                <td>{c.p?.country ?? "—"}</td>
                <td className={ui.cellMeta}>{formatDate(c.createdAt)}</td>
                <td className="r num">{c.videos}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Panel>
    </>
  );
}
