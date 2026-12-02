import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { syncVideos } from "@/lib/video-sync";

// Called hourly by a scheduler (Vercel Cron, crontab, etc.) with `Authorization: Bearer $CRON_SECRET`.
export const dynamic = "force-dynamic";

function authorized(header: string | null) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !header) return false; // unset secret means the endpoint is closed, never open
  const a = Buffer.from(header);
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(req: Request) {
  if (!authorized(req.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const result = await syncVideos();
  return NextResponse.json(result, { status: result.error ? 502 : 200 });
}
