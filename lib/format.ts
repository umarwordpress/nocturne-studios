export type Currency = "USD" | "PKR";

const money = {
  USD: new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", currencyDisplay: "code" }),
  PKR: new Intl.NumberFormat("en-US", { style: "currency", currency: "PKR", currencyDisplay: "code", minimumFractionDigits: 2, maximumFractionDigits: 2 }),
};

/** "USD 24.00" — currency always shown explicitly. Input is minor units. */
export const formatMoney = (minor: number, currency: Currency) =>
  money[currency].format(minor / 100).replace(/\u00a0/g, " ");

export const formatNumber = (n: number) => n.toLocaleString("en-US");

// All times are shown in Pakistan time with the zone named, as the spec asks for exact times.
const dateTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Karachi",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});
const dateOnly = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Karachi",
  day: "numeric",
  month: "short",
  year: "numeric",
});

export const formatDateTime = (iso: string) => `${dateTime.format(new Date(iso))} PKT`;
export const formatDate = (iso: string) => dateOnly.format(new Date(iso));

/** "USD 2.00 per 1,000 eligible views" */
export const formatRate = (minorPerThousand: number, currency: Currency) =>
  `${formatMoney(minorPerThousand, currency)} per 1,000 eligible views`;

/** "United States 5.00 · United Kingdom 4.00", or "" when the campaign has one rate for everyone. */
export const formatCountryRates = (rates: Record<string, number>, currency: Currency) =>
  Object.entries(rates)
    .map(([country, minor]) => `${country} ${formatMoney(minor, currency)}`)
    .join(" · ");
