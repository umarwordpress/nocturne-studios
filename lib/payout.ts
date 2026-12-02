// Payout account rules, shared by the creator form's server action and tests.
// shortcut: payouts are sent by hand by an admin; replace with a payment provider API when volume needs it.

export const payoutMethods = ["Bank transfer", "JazzCash", "Easypaisa"] as const;
export type PayoutMethod = (typeof payoutMethods)[number];

export type PayoutAccount = {
  method: PayoutMethod;
  accountTitle: string;
  accountNumber: string; // IBAN / account number for banks, 03XXXXXXXXX for wallets
  bankName: string | null;
};

/** Returns the cleaned account, or field errors keyed by form field name. */
export function validatePayout(input: Record<string, string>): { account?: PayoutAccount; fieldErrors?: Record<string, string> } {
  const method = input.method as PayoutMethod;
  const accountTitle = (input.accountTitle ?? "").trim().replace(/\s+/g, " ");
  const bankName = (input.bankName ?? "").trim();
  let accountNumber = (input.accountNumber ?? "").replace(/[\s-]/g, "").toUpperCase();
  const fe: Record<string, string> = {};

  if (!payoutMethods.includes(method)) fe.method = "Choose a payout method.";
  if (accountTitle.length < 2 || accountTitle.length > 80) fe.accountTitle = "Enter the name exactly as it appears on the account.";

  if (method === "Bank transfer") {
    if (bankName.length < 2 || bankName.length > 80) fe.bankName = "Enter your bank's name.";
    if (!/^[A-Z0-9]{8,34}$/.test(accountNumber)) fe.accountNumber = "Enter your IBAN or account number (letters and digits only).";
  } else if (method) {
    if (/^\+?92/.test(accountNumber)) accountNumber = "0" + accountNumber.replace(/^\+?92/, "");
    if (!/^03\d{9}$/.test(accountNumber)) fe.accountNumber = `Enter your ${method} mobile number, e.g. 03001234567.`;
  }

  if (Object.keys(fe).length) return { fieldErrors: fe };
  return { account: { method, accountTitle, accountNumber, bankName: method === "Bank transfer" ? bankName : null } };
}

/** Account number with all but the last 4 characters hidden, for lists. */
export const maskAccount = (n: string) => (n.length <= 4 ? n : "•••• " + n.slice(-4));
