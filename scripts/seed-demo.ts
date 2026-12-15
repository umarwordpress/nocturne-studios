// Loads the fictional dataset from lib/demo-data.ts into a LOCAL database.
//   node --env-file=.env.local scripts/seed-demo.ts
// Demo accounts all use @example.com and the password in DEMO_PASSWORD (default below).
// Refuses to run in production or against a non-local database: demo data must never
// mix with real users, analytics or wallets.
import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { hashPassword } from "better-auth/crypto";
import * as demo from "../lib/demo-data.ts";

const url = process.env.DATABASE_URL ?? "";
const host = (() => {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
})();
if (process.env.NODE_ENV === "production" || !["localhost", "127.0.0.1", "::1"].includes(host)) {
  console.error("Refusing to seed: demo data is for a local development database only.");
  process.exit(1);
}

const PASSWORD = process.env.DEMO_PASSWORD ?? "nocturne-demo-2026";
const sql = postgres(url, { max: 1 });

const creatorEmail: Record<string, string> = { cr1: "sana@example.com", cr2: "hamza@example.com", cr3: "ayesha@example.com" };
const brandEmail = (id: string) => `${demo.brands.find((b) => b.id === id)!.name.toLowerCase().replace(/[^a-z]+/g, "")}@example.com`;

try {
  const hash = await hashPassword(PASSWORD);
  await sql.begin(async (tx) => {
    // Clear earlier demo rows (only @example.com accounts and what they own).
    const old = await tx`select id from "user" where email like '%@example.com'`;
    const ids = old.map((r) => r.id as string);
    if (ids.length) {
      await tx`delete from withdrawal_requests where creator_id in ${tx(ids)}`;
      await tx`delete from video_submissions where creator_id in ${tx(ids)}`;
      await tx`delete from campaigns where brand_id in (select id from brand_profiles where owner_id in ${tx(ids)})`;
      await tx`delete from audit_logs where actor_id in ${tx(ids)}`;
      await tx`delete from "user" where id in ${tx(ids)}`;
    }

    const userId = new Map<string, string>();
    const addUser = async (key: string, name: string, email: string, role: string) => {
      const id = randomUUID();
      userId.set(key, id);
      await tx`insert into "user" (id, name, email, email_verified, role) values (${id}, ${name}, ${email}, true, ${role})`;
      await tx`insert into account (id, account_id, provider_id, user_id, password) values (${randomUUID()}, ${id}, 'credential', ${id}, ${hash})`;
      return id;
    };

    for (const c of demo.creators) {
      const id = await addUser(c.id, c.name, creatorEmail[c.id], "creator");
      const p = demo.profiles.creator[c.id as "cr1"];
      await tx`insert into creator_profiles (user_id, display_name, phone, country, currency, bio)
               values (${id}, ${c.channel}, ${p?.phone ?? null}, ${c.country}, ${p?.currency ?? "PKR"}, ${p?.bio ?? null})`;
    }
    await addUser("admin", "Platform Admin", "admin@example.com", "admin");

    const brandId = new Map<string, string>();
    for (const b of demo.brands) {
      const ownerId = await addUser(b.id, `${b.name} team`, brandEmail(b.id), "brand");
      const id = randomUUID();
      brandId.set(b.id, id);
      const p = demo.profiles.brand[b.id as "b1"];
      await tx`insert into brand_profiles (id, owner_id, brand_name, legal_name, website, description, contact_name, phone, country, verification)
               values (${id}, ${ownerId}, ${b.name}, ${p?.legalName ?? null}, ${p?.website ?? null}, ${p?.description ?? null},
                       ${p?.contactName ?? `${b.name} team`}, ${p?.phone ?? null}, 'Pakistan', ${b.verified ? "Verified" : "Pending"})`;
    }

    const campaignId = new Map<string, string>();
    for (const c of demo.campaigns) {
      const id = randomUUID();
      campaignId.set(c.id, id);
      const reviewed = !["Draft", "Pending approval"].includes(c.status);
      await tx`insert into campaigns (id, brand_id, title, summary, platforms, currency, rate_minor, budget_minor, cap_views_per_video,
                                      starts_at, ends_at, status, eligibility, guidelines, submitted_for_approval_at, reviewed_at, reviewed_by)
               values (${id}, ${brandId.get(c.brandId)!}, ${c.title}, ${c.summary}, ${c.platforms}, ${c.currency}, ${c.rateMinor},
                       ${c.budgetMinor}, ${c.capViewsPerVideo}, ${c.startsAt}, ${c.endsAt}, ${c.status}, ${c.eligibility},
                       ${c.guidelines}, ${c.submittedForApprovalAt ?? (reviewed ? c.startsAt : null)},
                       ${reviewed ? c.startsAt : null}, ${reviewed ? userId.get("admin")! : null})`;
    }

    const joins = new Set<string>();
    for (const s of demo.submissions) {
      const cid = campaignId.get(s.campaignId)!;
      const uid = userId.get(s.creatorId)!;
      if (!joins.has(cid + uid)) {
        joins.add(cid + uid);
        await tx`insert into campaign_joins (campaign_id, creator_id, joined_at, status) values (${cid}, ${uid}, ${s.submittedAt}, ${"Approved"})`;
      }
      const sid = randomUUID();
      await tx`insert into video_submissions (id, campaign_id, creator_id, platform, video_id, url, title, status, earning_status,
                                              rejection_reason, sync_ok, sync_error, last_sync_at, submitted_at)
               values (${sid}, ${cid}, ${uid}, 'YouTube', ${s.videoId}, ${`https://www.youtube.com/watch?v=${s.videoId}`}, ${s.title},
                       ${s.status}, ${s.earningStatus}, ${s.rejectionReason ?? null}, ${s.sync.ok}, ${s.sync.error ?? null},
                       ${s.sync.lastSuccessAt}, ${s.submittedAt})`;
      for (const snap of s.snapshots) {
        await tx`insert into video_metric_snapshots (submission_id, at, views) values (${sid}, ${snap.at}, ${snap.views})`;
      }
    }

    for (const w of demo.withdrawals) {
      await tx`insert into withdrawal_requests (creator_id, amount_minor, currency, method, status, reference, requested_at)
               values (${userId.get(w.creatorId)!}, ${w.amountMinor}, ${w.currency}, ${w.method}, ${w.status}, ${w.reference}, ${w.requestedAt})`;
    }
  });
  console.log("Demo data loaded. Log in with any @example.com account listed in scripts/seed-demo.ts and DEMO_PASSWORD.");
} catch (e) {
  console.error(e);
  process.exitCode = 1;
} finally {
  await sql.end();
}
