// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkEarningApproval, checkWithdrawal, earningMinor, eligibleViews, parseMoneyToMinor, youtubeVideoId } from "./earnings.ts";

const snaps = [
  { at: "2026-12-01T10:00:00Z", views: 5000 },
  { at: "2026-12-01T11:00:00Z", views: 7000 },
  { at: "2026-12-01T12:00:00Z", views: 9500 },
  { at: "2026-12-01T13:00:00Z", views: 12000 },
];

test("eligible views = last reading minus baseline, not a sum of snapshots", () => {
  assert.equal(eligibleViews(snaps, "2026-12-02T00:00:00Z"), 7000);
});

test("readings after the cutoff are ignored", () => {
  assert.equal(eligibleViews(snaps, "2026-12-01T12:30:00Z"), 4500);
});

test("cap limits eligible views; a downward correction is followed; never negative", () => {
  assert.equal(eligibleViews(snaps, "2026-12-02T00:00:00Z", 5000), 5000);
  const corrected = [...snaps, { at: "2026-12-01T14:00:00Z", views: 11000 }];
  assert.equal(eligibleViews(corrected, "2026-12-02T00:00:00Z"), 6000);
  assert.equal(eligibleViews([{ at: snaps[0].at, views: 900 }, { at: snaps[1].at, views: 100 }], "2027-01-01"), 0);
  assert.equal(eligibleViews([snaps[0]], "2027-01-01"), 0);
});

test("earning: USD 2 per 1,000 eligible views, rounded down to the cent", () => {
  assert.equal(earningMinor(12000, 200), 2400);
  assert.equal(earningMinor(7000, 200), 1400);
  assert.equal(earningMinor(1, 150), 0);
  assert.equal(earningMinor(27333, 150), 4099);
});

test("withdrawal checks", () => {
  assert.equal(checkWithdrawal(1000, 2110, 1000), null);
  assert.match(checkWithdrawal(999, 2110, 1000)!, /minimum/);
  assert.match(checkWithdrawal(2111, 2110, 1000)!, /available/);
  assert.match(checkWithdrawal(0, 2110, 1000)!, /greater than zero/);
  assert.match(checkWithdrawal(10.5, 2110, 1000)!, /greater than zero/);
});

test("YouTube URL parsing", () => {
  const id = "dQw4w9WgXcQ";
  for (const u of [
    `https://www.youtube.com/watch?v=${id}`,
    `https://youtube.com/watch?v=${id}&t=30s`,
    `https://m.youtube.com/watch?v=${id}`,
    `https://youtu.be/${id}?si=abc`,
    `https://www.youtube.com/shorts/${id}`,
    `  https://www.youtube.com/embed/${id}  `,
  ]) {
    assert.equal(youtubeVideoId(u), id, u);
  }
  for (const u of ["", "not a url", "https://vimeo.com/123", "https://youtube.com/watch?v=short", "javascript:alert(1)", "https://evil.com/watch?v=dQw4w9WgXcQ"]) {
    assert.equal(youtubeVideoId(u), null, u);
  }
});

test("money parsing into minor units", () => {
  assert.equal(parseMoneyToMinor("15"), 1500);
  assert.equal(parseMoneyToMinor("15.5"), 1550);
  assert.equal(parseMoneyToMinor(" 1,250.75 "), 125075);
  assert.equal(parseMoneyToMinor("0.29"), 29);
  for (const bad of ["", "-5", "1.234", "abc", "1e3", "12.", ".5"]) assert.equal(parseMoneyToMinor(bad), null, bad);
});

import { liveStatus, pkt, validateCampaign, emptyCampaign } from "./campaign-schema.ts";

test("campaign status follows its dates", () => {
  const c = { status: "Scheduled", startsAt: "2026-12-05T00:00:00Z", endsAt: "2026-12-08T00:00:00Z" };
  assert.equal(liveStatus(c, Date.parse("2026-12-04T00:00:00Z")), "Scheduled");
  assert.equal(liveStatus(c, Date.parse("2026-12-06T00:00:00Z")), "Active");
  assert.equal(liveStatus(c, Date.parse("2026-12-09T00:00:00Z")), "Expired");
  assert.equal(liveStatus({ ...c, status: "Draft" }, Date.parse("2026-12-09T00:00:00Z")), "Draft");
});

test("campaign form: Pakistan time and validation", () => {
  assert.equal(new Date(pkt("2026-12-05T18:00")).toISOString(), "2026-12-05T13:00:00.000Z");
  assert.ok(Number.isNaN(pkt("2026-12-05")));
  const now = Date.parse("2026-12-01T00:00:00Z");
  const good = {
    ...emptyCampaign,
    title: "Winter launch",
    summary: "Show the product in your morning routine for at least 30 seconds.",
    rate: "2",
    budget: "500",
    startsAt: "2026-12-02T09:00",
    endsAt: "2026-12-05T23:59",
    guidelines: "Say the brand name",
  };
  assert.deepEqual(validateCampaign(good, now), {});
  const e = validateCampaign({ ...good, budget: "1.99", endsAt: "2027-02-01T00:00", cap: "12.5" }, now);
  assert.ok(e.budget && e.endsAt && e.cap);
  assert.ok(validateCampaign({ ...good, startsAt: "2026-11-30T09:00" }, now).startsAt);
});

test("earning approval: only after the campaign ends, reports reviewed, within budget", () => {
  const ok = { amountMinor: 500, campaignEnded: true, pendingReports: 0, approvedInCampaignMinor: 9500, budgetMinor: 10000 };
  assert.equal(checkEarningApproval(ok), null);
  assert.match(checkEarningApproval({ ...ok, campaignEnded: false })!, /after the campaign ends/);
  assert.match(checkEarningApproval({ ...ok, pendingReports: 1 })!, /pending view reports/);
  assert.match(checkEarningApproval({ ...ok, amountMinor: 501 })!, /over its budget/);
  assert.match(checkEarningApproval({ ...ok, amountMinor: -1 })!, /zero or more/);
  assert.equal(checkEarningApproval({ ...ok, amountMinor: 0 }), null);
});

import { validateSettings, DEFAULT_LIMITS } from "./campaign-schema.ts";

test("platform settings: parses money to minor units and checks day limits", () => {
  const ok = validateSettings({ minUsd: "10", minPkr: "2,000", minDays: "3", maxDays: "45" });
  assert.deepEqual(ok.settings, { minDays: 3, maxDays: 45, minWithdrawalMinor: { USD: 1000, PKR: 200000 } });
  const bad = validateSettings({ minUsd: "0", minPkr: "abc", minDays: "10", maxDays: "5" });
  assert.deepEqual(Object.keys(bad.fieldErrors ?? {}).sort(), ["maxDays", "minPkr", "minUsd"]);
  assert.ok(validateSettings({ minUsd: "1", minPkr: "1", minDays: "0", maxDays: "5" }).fieldErrors?.minDays);
});

test("campaign duration uses the given limits", () => {
  const now = Date.parse("2026-12-01T00:00:00+05:00");
  const v = { ...emptyCampaign, title: "Winter launch", summary: "x".repeat(40), rate: "2", budget: "100", guidelines: "Show the product", startsAt: "2026-12-02T00:00", endsAt: "2027-01-12T00:00" };
  assert.ok(validateCampaign(v, now, DEFAULT_LIMITS).endsAt);
  assert.equal(validateCampaign(v, now, { minDays: 1, maxDays: 60 }).endsAt, undefined);
});
