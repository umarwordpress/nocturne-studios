// Supported platforms and link parsing. Pure, so the submit form and the server share it.
import { youtubeVideoId } from "./earnings.ts";

export const platforms = ["YouTube", "TikTok", "Instagram", "Facebook"] as const;
export type Platform = (typeof platforms)[number];

/**
 * YouTube views come from its public API. The others only expose views to the account owner,
 * so creators report them with a screenshot and an admin verifies.
 * shortcut: manual view reports; switch each platform to OAuth sync once its app review is approved.
 */
export const isManual = (p: string) => p !== "YouTube";

export type ParsedVideo = { platform: Platform; videoId: string; url: string };

/** Recognises a video link and returns a canonical URL, or a message saying what's wrong. */
export function parseVideoUrl(input: string): ParsedVideo | { error: string } {
  let u: URL;
  try {
    u = new URL(input.trim());
  } catch {
    return { error: "Paste the full link to your video, starting with https://" };
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return { error: "Paste the full link to your video." };
  const host = u.hostname.replace(/^(www\.|m\.|web\.)/, "");
  const path = u.pathname;
  const short = "Short links can't be checked. Open the video and copy its full address from the browser.";

  if (host === "youtube.com" || host === "youtu.be" || host === "music.youtube.com") {
    const id = youtubeVideoId(input);
    return id ? { platform: "YouTube", videoId: id, url: `https://www.youtube.com/watch?v=${id}` } : { error: "That isn't a YouTube video link." };
  }
  if (host === "tiktok.com") {
    const m = path.match(/^\/@([\w.-]+)\/video\/(\d{8,25})/);
    return m
      ? { platform: "TikTok", videoId: m[2], url: `https://www.tiktok.com/@${m[1]}/video/${m[2]}` }
      : { error: "Use a TikTok video link like https://www.tiktok.com/@you/video/123…" };
  }
  if (host === "vm.tiktok.com" || host === "vt.tiktok.com" || host === "fb.watch") return { error: short };
  if (host === "instagram.com") {
    const m = path.match(/^\/(?:[\w.]+\/)?(reel|reels|p|tv)\/([\w-]{5,40})/);
    return m
      ? { platform: "Instagram", videoId: m[2], url: `https://www.instagram.com/reel/${m[2]}/` }
      : { error: "Use an Instagram reel or post link like https://www.instagram.com/reel/…" };
  }
  if (host === "facebook.com") {
    const id =
      (path === "/watch" || path === "/watch/" ? u.searchParams.get("v") : null) ??
      path.match(/^\/(?:[\w.-]+\/videos\/(?:[\w.-]+\/)?|reel\/)(\d{6,25})/)?.[1] ??
      null;
    return id && /^\d{6,25}$/.test(id)
      ? { platform: "Facebook", videoId: id, url: `https://www.facebook.com/watch/?v=${id}` }
      : { error: "Use a Facebook video or reel link like https://www.facebook.com/watch/?v=…" };
  }
  return { error: "Paste a YouTube, TikTok, Instagram or Facebook video link." };
}

/** Screenshot proof for manual view reports: PNG, JPEG or WebP up to 3 MB, checked by content not name. */
export const MAX_PROOF_BYTES = 3 * 1024 * 1024;
export function imageType(bytes: Uint8Array): "image/png" | "image/jpeg" | "image/webp" | null {
  const b = bytes;
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP") return "image/webp";
  return null;
}

/** "12,345" / "12345" → 12345; null for anything that isn't a whole number of views. */
export function parseViews(input: string): number | null {
  const s = input.trim().replace(/[,\s]/g, "");
  return /^\d{1,12}$/.test(s) ? Number(s) : null;
}
