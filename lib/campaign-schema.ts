// Campaign brief validation, shared by the form (instant feedback) and the server
// action (the check that counts). Pure functions, so it runs in both places.

import { parseMoneyToMinor } from "./earnings.ts";
import type { Currency } from "./format";
import { platforms, type Platform } from "./platforms.ts";

// shortcut: duration limits are hard-coded; move to admin Platform Settings in Phase 3.
export const MIN_DAYS = 1;
export const MAX_DAYS = 30;

export type CampaignValues = {
  title: string;
  summary: string;
  currency: Currency;
  rate: string;
  budget: string;
  cap: string;
  startsAt: string; // datetime-local text, read as Pakistan time
  endsAt: string;
  eligibility: string; // one rule per line
  guidelines: string;
  prohibited: string;
  platforms: string[];
};
export type CampaignErrors = Partial<Record<keyof CampaignValues, string>>;

export const emptyCampaign: CampaignValues = {
  title: "",
  summary: "",
  currency: "USD",
  rate: "",
  budget: "",
  cap: "",
  startsAt: "",
  endsAt: "",
  eligibility: "Only views after the video is submitted count",
  guidelines: "",
  prohibited: "",
  platforms: ["YouTube"],
};

/** datetime-local value ("2026-12-05T18:00") interpreted as Asia/Karachi (UTC+5, no DST). */
export const pkt = (v: string) => (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v) ? Date.parse(`${v}:00+05:00`) : NaN);

export const lines = (v: string) =>
  v
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 20)
    .map((l) => l.slice(0, 200));

export function validateCampaign(v: CampaignValues, now: number): CampaignErrors {
  const e: CampaignErrors = {};
  const title = v.title.trim();
  if (title.length < 5 || title.length > 120) e.title = "Give the campaign a title (5–120 characters).";
  const summary = v.summary.trim();
  if (summary.length < 30 || summary.length > 2000) e.summary = "Describe what creators should make (30–2,000 characters).";
  if (v.currency !== "USD" && v.currency !== "PKR") e.currency = "Choose USD or PKR.";
  const rate = parseMoneyToMinor(v.rate);
  if (!rate) e.rate = "Enter a reward rate greater than zero.";
  const budget = parseMoneyToMinor(v.budget);
  if (!budget) e.budget = "Enter a total budget.";
  else if (rate && budget < rate) e.budget = "The budget must cover at least 1,000 eligible views.";
  if (v.cap.trim() && !/^\d{1,9}$/.test(v.cap.trim())) e.cap = "Use a whole number of views, or leave it empty.";
  const start = pkt(v.startsAt);
  const end = pkt(v.endsAt);
  if (Number.isNaN(start)) e.startsAt = "Choose a start date and time.";
  else if (start < now) e.startsAt = "The start must be in the future.";
  if (Number.isNaN(end)) e.endsAt = "Choose an end date and time.";
  else if (!Number.isNaN(start)) {
    const days = (end - start) / 86_400_000;
    if (days < MIN_DAYS || days > MAX_DAYS) e.endsAt = `Campaigns run between ${MIN_DAYS} and ${MAX_DAYS} days.`;
  }
  if (!v.platforms.length || !v.platforms.every((p) => (platforms as readonly string[]).includes(p))) {
    e.platforms = "Choose at least one platform.";
  }
  if (!lines(v.guidelines).length) e.guidelines = "List at least one content requirement.";
  return e;
}

/** Converts validated form values into database columns. Call only after validateCampaign passes. */
export function toCampaignRow(v: CampaignValues) {
  return {
    title: v.title.trim(),
    summary: v.summary.trim(),
    currency: v.currency,
    rateMinor: parseMoneyToMinor(v.rate)!,
    budgetMinor: parseMoneyToMinor(v.budget)!,
    capViewsPerVideo: v.cap.trim() ? Number(v.cap.trim()) : null,
    startsAt: new Date(pkt(v.startsAt)),
    endsAt: new Date(pkt(v.endsAt)),
    eligibility: lines(v.eligibility),
    guidelines: lines(v.guidelines),
    prohibited: lines(v.prohibited),
    // Kept in the canonical order so lists and icons always read the same way.
    platforms: platforms.filter((p) => v.platforms.includes(p)) as Platform[],
  };
}

/** Status as of `now`: approved campaigns move Scheduled → Active → Expired on their own dates. */
export function liveStatus<S extends string>(c: { status: S; startsAt: Date | string; endsAt: Date | string }, now = Date.now()) {
  const start = new Date(c.startsAt).getTime();
  const end = new Date(c.endsAt).getTime();
  if ((c.status === "Scheduled" || c.status === "Active") && end <= now) return "Expired" as S;
  if (c.status === "Scheduled" && start <= now) return "Active" as S;
  return c.status;
}
