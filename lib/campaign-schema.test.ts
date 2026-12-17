// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { assetsError, emptyCampaign, parseAsset, rateFor, toCampaignRow, validateCampaign } from "./campaign-schema.ts";

test("creators earn their country's rate, else the default; no country means Pakistan", () => {
  const c = { rateMinor: 200, countryRates: { "United States": 500, Pakistan: 150 } };
  assert.equal(rateFor(c, "United States"), 500);
  assert.equal(rateFor(c, "Other"), 200);
  assert.equal(rateFor(c, null), 150);
});

test("country rates are optional, must be positive, and are stored in minor units", () => {
  const v = { ...emptyCampaign, rate: "2", countryRates: { "United States": "5", Pakistan: " " } };
  assert.equal(validateCampaign(v, 0).countryRates, undefined);
  assert.deepEqual(toCampaignRow(v).countryRates, { "United States": 500 });
  assert.match(validateCampaign({ ...v, countryRates: { "United Kingdom": "0" } }, 0).countryRates!, /United Kingdom/);
});

test("content lines are links with an optional label; anything else is refused", () => {
  assert.deepEqual(parseAsset("Logo pack - https://drive.google.com/x"), { label: "Logo pack", url: "https://drive.google.com/x" });
  assert.deepEqual(parseAsset("https://www.dropbox.com/s/a"), { label: "dropbox.com", url: "https://www.dropbox.com/s/a" });
  assert.equal(parseAsset("javascript:alert(1)"), null);
  assert.equal(parseAsset("just text"), null);
  assert.equal(assetsError(""), undefined);
  assert.match(assetsError("https://a.com\nno link here")!, /https/);
});
