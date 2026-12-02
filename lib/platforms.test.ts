// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { imageType, parseVideoUrl, parseViews } from "./platforms.ts";

const ok = (url: string) => {
  const r = parseVideoUrl(url);
  assert.ok(!("error" in r), `${url} → ${"error" in r ? r.error : ""}`);
  return r;
};

test("recognises each platform and canonicalises the link", () => {
  assert.deepEqual(ok("https://youtu.be/dQw4w9WgXcQ?si=x"), { platform: "YouTube", videoId: "dQw4w9WgXcQ", url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" });
  assert.deepEqual(ok("https://www.tiktok.com/@sana.m/video/7301234567890123456?is_from_webapp=1"), {
    platform: "TikTok", videoId: "7301234567890123456", url: "https://www.tiktok.com/@sana.m/video/7301234567890123456",
  });
  assert.equal(ok("https://www.instagram.com/reel/C1a2B3c4D5e/?igsh=abc").videoId, "C1a2B3c4D5e");
  assert.equal(ok("https://instagram.com/sana.m/p/C1a2B3c4D5e/").platform, "Instagram");
  assert.equal(ok("https://www.facebook.com/watch/?v=1234567890123").videoId, "1234567890123");
  assert.equal(ok("https://m.facebook.com/somepage/videos/1234567890123/").videoId, "1234567890123");
  assert.equal(ok("https://www.facebook.com/reel/987654321012").platform, "Facebook");
});

test("same video in different link styles gives the same id", () => {
  assert.equal(ok("https://www.instagram.com/reels/C1a2B3c4D5e/").url, ok("https://instagram.com/p/C1a2B3c4D5e").url);
});

test("rejects short links, profiles and other sites with a reason", () => {
  for (const u of ["https://vm.tiktok.com/ZMabc/", "https://fb.watch/abc", "https://www.tiktok.com/@sana.m", "https://example.com/v/1", "not a url"]) {
    assert.ok("error" in parseVideoUrl(u), u);
  }
});

test("image type comes from the bytes, not the file name", () => {
  assert.equal(imageType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0, 0])), "image/png");
  assert.equal(imageType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])), "image/jpeg");
  assert.equal(imageType(new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8 ")), "image/webp");
  assert.equal(imageType(new TextEncoder().encode("<svg>")), null);
});

test("views must be a whole number", () => {
  assert.equal(parseViews("12,345"), 12345);
  assert.equal(parseViews("1.5k"), null);
  assert.equal(parseViews("-3"), null);
});
