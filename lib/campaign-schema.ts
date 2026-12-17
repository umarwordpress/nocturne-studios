// Campaign brief validation, shared by the form (instant feedback) and the server
// action (the check that counts). Pure functions, so it runs in both places.

import { parseMoneyToMinor } from "./earnings.ts";
import type { Currency } from "./format";
import { platforms, type Platform } from "./platforms.ts";

/** Campaign length limits. Admins change them in Platform settings; these are the defaults. */
export type DurationLimits = { minDays: number; maxDays: number };
export const DEFAULT_LIMITS: DurationLimits = { minDays: 1, maxDays: 30 };

/** Countries a profile can pick. Every one but "Other" can get its own campaign rate. */
export const countries = ["Pakistan", "United Arab Emirates", "Saudi Arabia", "United Kingdom", "United States", "Other"];
export const rateCountries = countries.filter((c) => c !== "Other");
/** Profiles saved before country was required show this country, so they get its rate. */
export const DEFAULT_COUNTRY = "Pakistan";

/** The rate a creator from `country` earns: the campaign's rate for that country, else its default rate. */
export const rateFor = (c: { rateMinor: number; countryRates: Record<string, number> }, country: string | null | undefined) =>
  c.countryRates[country ?? DEFAULT_COUNTRY] ?? c.rateMinor;

export type CampaignValues = {
  title: string;
  summary: string;
  currency: Currency;
  rate: string;
  countryRates: Record<string, string>; // empty means the default rate
  budget: string;
  cap: string;
  startsAt: string; // datetime-local text, read as Pakistan time
  endsAt: string;
  eligibility: string; // one rule per line
  guidelines: string;
  prohibited: string;
  assets: string; // content creators may use: one link per line, optionally "Label - https://…"
  platforms: string[];
};
export type CampaignErrors = Partial<Record<keyof CampaignValues, string>>;

const countryRateEntries = (v: CampaignValues) =>
  rateCountries.filter((k) => v.countryRates[k]?.trim()).map((k) => [k, parseMoneyToMinor(v.countryRates[k]!)] as const);

export const emptyCampaign: CampaignValues = {
  title: "",
  summary: "",
  currency: "USD",
  rate: "",
  countryRates: {},
  budget: "",
  cap: "",
  startsAt: "",
  endsAt: "",
  eligibility: "Only views after the video is submitted count",
  guidelines: "",
  prohibited: "",
  assets: "",
  platforms: ["YouTube"],
};

/** datetime-local value ("2026-12-05T18:00") interpreted as Asia/Karachi (UTC+5, no DST). */
export const pkt = (v: string) => (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v) ? Date.parse(`${v}:00+05:00`) : NaN);

export const lines = (v: string, max = 200) =>
  v
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 20)
    .map((l) => l.slice(0, max));

export function validateCampaign(v: CampaignValues, now: number, limits: DurationLimits = DEFAULT_LIMITS): CampaignErrors {
  const e: CampaignErrors = {};
  const title = v.title.trim();
  if (title.length < 5 || title.length > 120) e.title = "Give the campaign a title (5–120 characters).";
  const summary = v.summary.trim();
  if (summary.length < 30 || summary.length > 2000) e.summary = "Describe what creators should make (30–2,000 characters).";
  if (v.currency !== "USD" && v.currency !== "PKR") e.currency = "Choose USD or PKR.";
  const rate = parseMoneyToMinor(v.rate);
  if (!rate) e.rate = "Enter a reward rate greater than zero.";
  const bad = countryRateEntries(v).find(([, r]) => !r);
  if (bad) e.countryRates = `Enter a rate greater than zero for ${bad[0]}, or leave it empty.`;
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
    if (days < limits.minDays || days > limits.maxDays) {
      e.endsAt = `Campaigns run between ${limits.minDays} and ${limits.maxDays} days.`;
    }
  }
  if (!v.platforms.length || !v.platforms.every((p) => (platforms as readonly string[]).includes(p))) {
    e.platforms = "Choose at least one platform.";
  }
  if (!lines(v.guidelines).length) e.guidelines = "List at least one content requirement.";
  const assets = assetsError(v.assets);
  if (assets) e.assets = assets;
  return e;
}

/** A content line: "Logo pack - https://drive.google.com/…" or a bare link. Null when it has no http(s) link. */
export function parseAsset(line: string): { label: string; url: string } | null {
  const m = line.match(/https?:\/\/\S+/);
  if (!m) return null;
  try {
    const url = new URL(m[0]);
    const label = line.replace(m[0], "").replace(/[\s:|–-]+$/, "").trim();
    return { label: label || url.hostname.replace(/^www\./, ""), url: url.href };
  } catch {
    return null;
  }
}

/** Error for the content-to-use lines, if any line lacks a link. */
export const assetsError = (v: string) =>
  lines(v, 1000).some((l) => !parseAsset(l)) ? "Each line needs a link starting with https://, e.g. a Google Drive folder." : undefined;

/** Converts validated form values into database columns. Call only after validateCampaign passes. */
export function toCampaignRow(v: CampaignValues) {
  return {
    title: v.title.trim(),
    summary: v.summary.trim(),
    currency: v.currency,
    rateMinor: parseMoneyToMinor(v.rate)!,
    countryRates: Object.fromEntries(countryRateEntries(v)) as Record<string, number>,
    budgetMinor: parseMoneyToMinor(v.budget)!,
    capViewsPerVideo: v.cap.trim() ? Number(v.cap.trim()) : null,
    startsAt: new Date(pkt(v.startsAt)),
    endsAt: new Date(pkt(v.endsAt)),
    eligibility: lines(v.eligibility),
    guidelines: lines(v.guidelines),
    prohibited: lines(v.prohibited),
    assets: lines(v.assets, 1000), // long enough for share links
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

export type PlatformSettings = DurationLimits & { minWithdrawalMinor: Record<Currency, number> };

/** Validates the admin Platform settings form. Money is typed in major units ("10", "2000"). */
export function validateSettings(v: { minUsd: string; minPkr: string; minDays: string; maxDays: string }) {
  const fe: Record<string, string> = {};
  const usd = parseMoneyToMinor(v.minUsd);
  const pkr = parseMoneyToMinor(v.minPkr);
  const day = (t: string) => (/^\d{1,3}$/.test(t.trim()) ? Number(t) : NaN);
  const minDays = day(v.minDays);
  const maxDays = day(v.maxDays);
  if (!usd) fe.minUsd = "Enter a minimum greater than zero, e.g. 10.";
  if (!pkr) fe.minPkr = "Enter a minimum greater than zero, e.g. 2000.";
  if (!(minDays >= 1 && minDays <= 365)) fe.minDays = "Use a whole number of days between 1 and 365.";
  if (!(maxDays >= 1 && maxDays <= 365)) fe.maxDays = "Use a whole number of days between 1 and 365.";
  else if (minDays > maxDays) fe.maxDays = "The longest campaign can't be shorter than the shortest.";
  if (Object.keys(fe).length) return { fieldErrors: fe };
  const settings: PlatformSettings = { minDays, maxDays, minWithdrawalMinor: { USD: usd!, PKR: pkr! } };
  return { settings };
}
