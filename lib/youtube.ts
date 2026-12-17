// YouTube Data API v3 client. videos.list costs 1 quota unit per call of up to 50 IDs
// (default quota: 10,000 units/day). No server-only import so the parser stays testable.

export type VideoStats = { title: string; views: number };

const BATCH = 50; // API maximum IDs per videos.list call

/** Videos missing from the response are private, deleted or otherwise unavailable. */
export function parseVideosResponse(json: unknown): Map<string, VideoStats> {
  const out = new Map<string, VideoStats>();
  const items = (json as { items?: unknown[] })?.items ?? [];
  for (const raw of items) {
    const item = raw as { id?: string; snippet?: { title?: string }; statistics?: { viewCount?: string } };
    const views = Number(item.statistics?.viewCount);
    if (item.id && Number.isSafeInteger(views) && views >= 0) {
      out.set(item.id, { title: item.snippet?.title ?? "", views });
    }
  }
  return out;
}

export async function fetchVideoStats(ids: string[], apiKey = process.env.YOUTUBE_API_KEY): Promise<Map<string, VideoStats>> {
  if (!apiKey) throw new Error("YOUTUBE_API_KEY is not set.");
  const out = new Map<string, VideoStats>();
  for (let i = 0; i < ids.length; i += BATCH) {
    const url = new URL("https://www.googleapis.com/youtube/v3/videos");
    url.searchParams.set("part", "snippet,statistics");
    url.searchParams.set("id", ids.slice(i, i + BATCH).join(","));
    url.searchParams.set("key", apiKey);
    const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(15_000) });
    if (!res.ok) throw new Error(`YouTube API responded ${res.status}.`);
    for (const [id, stats] of parseVideosResponse(await res.json())) out.set(id, stats);
  }
  return out;
}
