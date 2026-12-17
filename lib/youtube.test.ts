// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseVideosResponse } from "./youtube.ts";

test("parses views and titles; missing or bad items are treated as unavailable", () => {
  const map = parseVideosResponse({
    items: [
      { id: "aaaaaaaaaaa", snippet: { title: "Review" }, statistics: { viewCount: "12345" } },
      { id: "bbbbbbbbbbb", snippet: { title: "No stats" } },
      { id: "ccccccccccc", statistics: { viewCount: "-4" } },
    ],
  });
  assert.deepEqual([...map], [["aaaaaaaaaaa", { title: "Review", views: 12345 }]]);
  assert.equal(parseVideosResponse({}).size, 0);
  assert.equal(parseVideosResponse(null).size, 0);
});
