import "server-only";
// Takes a cumulative view reading for every live submission and stores it as a snapshot.
// Earnings are derived from these snapshots by lib/earnings.ts (last reading minus the
// first one, which is the baseline taken at submission).

import { and, eq, gt, inArray } from "drizzle-orm";
import { db, schema } from "./db";
import { fetchVideoStats, type VideoStats } from "./youtube";

const { videoSubmissions: subs, videoMetricSnapshots: snaps, campaigns } = schema;

/** Syncs the given submissions, or every live one. Never throws for API errors: they are recorded per video. */
export async function syncVideos(onlyIds?: string[]) {
  const now = new Date();
  const rows = await db
    .select({ id: subs.id, videoId: subs.videoId })
    .from(subs)
    .innerJoin(campaigns, eq(campaigns.id, subs.campaignId))
    .where(
      and(
        eq(subs.platform, "YouTube"), // other platforms are verified by hand (lib/platforms.ts)
        inArray(subs.status, ["Tracking", "Under review"]),
        // Readings after the campaign ends never count, so stop syncing then.
        gt(campaigns.endsAt, now),
        onlyIds ? inArray(subs.id, onlyIds) : undefined,
      ),
    );
  if (!rows.length) return { synced: 0, failed: 0 };

  let stats: Map<string, VideoStats>;
  try {
    stats = await fetchVideoStats([...new Set(rows.map((r) => r.videoId))]);
  } catch (e) {
    const error = e instanceof Error ? e.message : "YouTube sync failed.";
    await db.update(subs).set({ syncOk: false, syncError: error }).where(inArray(subs.id, rows.map((r) => r.id)));
    return { synced: 0, failed: rows.length, error };
  }

  const found = rows.filter((r) => stats.has(r.videoId));
  const missing = rows.filter((r) => !stats.has(r.videoId));
  await db.transaction(async (tx) => {
    if (found.length) {
      await tx.insert(snaps).values(found.map((r) => ({ submissionId: r.id, at: now, views: stats.get(r.videoId)!.views })));
    }
    for (const r of found) {
      const s = stats.get(r.videoId)!;
      await tx
        .update(subs)
        .set({ title: s.title || undefined, syncOk: true, syncError: null, lastSyncAt: now })
        .where(eq(subs.id, r.id));
    }
    if (missing.length) {
      await tx
        .update(subs)
        .set({ syncOk: false, syncError: "Video is private, deleted or unavailable on YouTube." })
        .where(inArray(subs.id, missing.map((r) => r.id)));
    }
  });
  return { synced: found.length, failed: missing.length };
}
