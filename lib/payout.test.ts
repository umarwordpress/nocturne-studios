// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { maskAccount, validatePayout } from "./payout.ts";

test("wallet numbers are normalised to 03XXXXXXXXX", () => {
  const r = validatePayout({ method: "JazzCash", accountTitle: " Ali  Khan ", accountNumber: "+92 300-1234567", bankName: "ignored" });
  assert.deepEqual(r.account, { method: "JazzCash", accountTitle: "Ali Khan", accountNumber: "03001234567", bankName: null });
});

test("bank transfer needs a bank name and an IBAN/account number", () => {
  const ok = validatePayout({ method: "Bank transfer", accountTitle: "Ali Khan", accountNumber: "pk36 scbl 0000 0011 2345 6702", bankName: "Standard Chartered" });
  assert.equal(ok.account?.accountNumber, "PK36SCBL0000001123456702");
  const bad = validatePayout({ method: "Bank transfer", accountTitle: "Ali Khan", accountNumber: "12", bankName: "" });
  assert.deepEqual(Object.keys(bad.fieldErrors ?? {}).sort(), ["accountNumber", "bankName"]);
});

test("rejects unknown methods and bad wallet numbers", () => {
  assert.ok(validatePayout({ method: "Crypto", accountTitle: "Ali", accountNumber: "x" }).fieldErrors?.method);
  assert.ok(validatePayout({ method: "Easypaisa", accountTitle: "Ali", accountNumber: "0300123" }).fieldErrors?.accountNumber);
});

test("masks all but the last four characters", () => {
  assert.equal(maskAccount("03001234567"), "•••• 4567");
});
