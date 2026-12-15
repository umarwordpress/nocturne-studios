// Money rules shared by every dashboard. Amounts are integers in minor units
// (cents / paisa) so no floating-point rounding ever touches a balance.

export type Snapshot = { at: string; views: number }; // cumulative views reported by the platform API

/**
 * Eligible views for one video: the latest cumulative reading at or before the
 * cutoff, minus the baseline reading taken at submission. Using last-minus-baseline
 * (never a sum of snapshots) means platform corrections that lower a count flow
 * through automatically. Clamped to [0, cap].
 */
export function eligibleViews(snapshots: Snapshot[], cutoffISO: string, capViews?: number): number {
  const cutoff = Date.parse(cutoffISO);
  const valid = snapshots
    .filter((s) => Date.parse(s.at) <= cutoff)
    .sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  if (valid.length < 2) return 0;
  const gained = Math.max(0, valid[valid.length - 1].views - valid[0].views);
  return capViews === undefined ? gained : Math.min(gained, capViews);
}

/** Earning in minor units. Rounds down to the minor unit, so we never pay more than the rate allows. */
export function earningMinor(eligible: number, ratePerThousandMinor: number): number {
  return Math.floor((eligible * ratePerThousandMinor) / 1000);
}

/** Latest reported cumulative views (not limited by cutoff), for display only. */
export function reportedViews(snapshots: Snapshot[]): number {
  return snapshots.reduce((latest, s) => (Date.parse(s.at) > Date.parse(latest.at) ? s : latest), snapshots[0])
    ?.views ?? 0;
}

/** Returns an error message, or null when the withdrawal request is allowed. */
export function checkWithdrawal(amountMinor: number, availableMinor: number, minimumMinor: number): string | null {
  if (!Number.isInteger(amountMinor) || amountMinor <= 0) return "Enter an amount greater than zero.";
  if (amountMinor < minimumMinor) return "The amount is below the minimum withdrawal.";
  if (amountMinor > availableMinor) return "The amount is more than your available balance.";
  return null;
}

/**
 * Extracts the 11-character YouTube video ID from the URL formats creators paste.
 * Returns null for anything that isn't a YouTube video link.
 */
export function youtubeVideoId(input: string): string | null {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.replace(/^(www\.|m\.|music\.)/, "");
  let id: string | null = null;
  if (host === "youtu.be") id = url.pathname.slice(1).split("/")[0];
  else if (host === "youtube.com") {
    if (url.pathname === "/watch") id = url.searchParams.get("v");
    else {
      const m = url.pathname.match(/^\/(shorts|embed|live)\/([^/]+)/);
      id = m ? m[2] : null;
    }
  }
  return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
}

/** "15", "15.5", "1,250.75" → minor units. Parses the text itself so user input never goes through float maths. */
export function parseMoneyToMinor(input: string): number | null {
  const m = input.trim().replace(/,/g, "").match(/^(\d{1,12})(?:\.(\d{1,2}))?$/);
  return m ? Number(m[1]) * 100 + Number((m[2] ?? "").padEnd(2, "0")) : null;
}

/**
 * Returns an error message, or null when an admin may approve this earning at `amountMinor`.
 * Earnings are final only after the campaign ends and every view report is reviewed, and a
 * campaign can never pay out more than its budget.
 */
export function checkEarningApproval(p: {
  amountMinor: number;
  campaignEnded: boolean;
  pendingReports: number;
  approvedInCampaignMinor: number;
  budgetMinor: number;
}): string | null {
  if (!p.campaignEnded) return "Earnings can be approved only after the campaign ends.";
  if (p.pendingReports > 0) return "Review this video's pending view reports first.";
  if (!Number.isInteger(p.amountMinor) || p.amountMinor < 0) return "Enter an amount of zero or more.";
  if (p.approvedInCampaignMinor + p.amountMinor > p.budgetMinor) {
    return "This would take the campaign over its budget. Adjust the amount down.";
  }
  return null;
}
