"use client";

import { useActionState, useId, useState } from "react";
import { createCampaignAction } from "@/app/(app)/actions";
import {
  emptyCampaign,
  rateCountries,
  pkt,
  validateCampaign,
  type CampaignErrors,
  type CampaignValues,
  type DurationLimits,
} from "@/lib/campaign-schema";
import { parseMoneyToMinor } from "@/lib/earnings";
import { isManual, platforms } from "@/lib/platforms";
import { PlatformIcon } from "@/components/Icons";
import { formatDateTime, formatMoney, formatNumber } from "@/lib/format";
import styles from "./Forms.module.css";

type Key = keyof CampaignValues;

export default function CampaignForm({ limits }: { limits: DurationLimits }) {
  const id = useId();
  const [v, setV] = useState<CampaignValues>(emptyCampaign);
  const [clientErrors, setClientErrors] = useState<CampaignErrors>({});
  const [checked, setChecked] = useState(false);
  const [state, run, pending] = useActionState(createCampaignAction, null);
  // The server is the final check; its errors show alongside instant client feedback.
  const errors: CampaignErrors = { ...clientErrors, ...(state?.fieldErrors as CampaignErrors) };

  const set = (k: Key) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const next = { ...v, [k]: e.target.value };
    setV(next);
    if (checked) setClientErrors(validateCampaign(next, Date.now(), limits));
  };

  const rate = parseMoneyToMinor(v.rate);
  const budget = parseMoneyToMinor(v.budget);
  const coverage = rate && budget ? Math.floor((budget * 1000) / rate) : null;

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    setChecked(true);
    const found = validateCampaign(v, Date.now(), limits);
    setClientErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      e.preventDefault();
      document.getElementById(`${id}-${first}`)?.focus();
    }
  }

  const field = (k: Key, label: string, input: React.ReactNode, help?: string) => (
    <div className={styles.field}>
      <label htmlFor={`${id}-${k}`}>{label}</label>
      {input}
      {errors[k] ? (
        <p id={`${id}-${k}-msg`} className={styles.error}>
          {errors[k]}
        </p>
      ) : (
        help && (
          <p id={`${id}-${k}-msg`} className={styles.hint}>
            {help}
          </p>
        )
      )}
    </div>
  );
  const props = (k: Exclude<Key, "countryRates">) => ({
    id: `${id}-${k}`,
    name: k,
    value: v[k],
    onChange: set(k),
    className: styles.input,
    "aria-invalid": Boolean(errors[k]),
    "aria-describedby": `${id}-${k}-msg`,
  });

  return (
    <form action={run} onSubmit={onSubmit} noValidate className={styles.form} style={{ gap: 20 }}>
      {field("title", "Campaign title", <input {...props("title")} maxLength={120} />)}
      {field("summary", "Brief", <textarea rows={4} {...props("summary")} maxLength={2000} />, "What should creators make, and what is the objective?")}

      <div className={`${styles.row} ${styles.rowTop}`}>
        {field(
          "currency",
          "Currency",
          <select {...props("currency")}>
            <option>USD</option>
            <option>PKR</option>
          </select>,
        )}
        {field("rate", `Rate per 1K views (${v.currency})`, <input inputMode="decimal" {...props("rate")} className={`${styles.input} num`} />, "Paid on eligible views only")}
        {field("budget", `Total budget (${v.currency})`, <input inputMode="decimal" {...props("budget")} className={`${styles.input} num`} />, "Shared across platforms")}
        {field("cap", "Cap per video (views)", <input inputMode="numeric" {...props("cap")} className={`${styles.input} num`} />, "Optional")}
      </div>
      <fieldset className={styles.field} aria-describedby={`${id}-countryRates-msg`}>
        <legend style={{ fontSize: "var(--fs-sm)", fontWeight: 600, marginBottom: 8 }}>Rate by creator country (optional)</legend>
        <div className={`${styles.row} ${styles.rowTop}`}>
          {rateCountries.map((k, i) => (
            <div key={k} className={styles.field}>
              {/* The first input takes the field id so an error can focus it. */}
              <label htmlFor={i === 0 ? `${id}-countryRates` : `${id}-rate-${i}`}>{k}</label>
              <input
                id={i === 0 ? `${id}-countryRates` : `${id}-rate-${i}`}
                name={`rate:${k}`}
                inputMode="decimal"
                placeholder={v.rate || "Default"}
                value={v.countryRates[k] ?? ""}
                onChange={(e) => {
                  const next = { ...v, countryRates: { ...v.countryRates, [k]: e.target.value } };
                  setV(next);
                  if (checked) setClientErrors(validateCampaign(next, Date.now(), limits));
                }}
                className={`${styles.input} num`}
                aria-invalid={Boolean(errors.countryRates)}
              />
            </div>
          ))}
        </div>
        <p id={`${id}-countryRates-msg`} className={errors.countryRates ? styles.error : styles.hint}>
          {errors.countryRates ?? `Per 1K views in ${v.currency}. Leave empty to pay the rate above; creators see only their own country's rate.`}
        </p>
      </fieldset>
      {coverage !== null && (
        <p className={styles.hint}>
          {formatMoney(budget!, v.currency)} covers up to <strong className="num">{formatNumber(coverage)}</strong> eligible
          views at this rate.
        </p>
      )}

      <div className={`${styles.row} ${styles.rowTop}`}>
        {field("startsAt", "Starts (Pakistan time)", <input type="datetime-local" {...props("startsAt")} />)}
        {field(
          "endsAt",
          "Ends (Pakistan time)",
          <input type="datetime-local" {...props("endsAt")} />,
          !Number.isNaN(pkt(v.endsAt)) ? `Ends ${formatDateTime(new Date(pkt(v.endsAt)).toISOString())}` : `${limits.minDays}–${limits.maxDays} days`,
        )}
      </div>

      <fieldset className={styles.field} aria-describedby={`${id}-platforms-msg`}>
        <legend style={{ fontSize: "var(--fs-sm)", fontWeight: 600, marginBottom: 8 }}>Platforms</legend>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
          {platforms.map((p, i) => (
            <label key={p} style={{ fontWeight: 400, display: "flex", gap: 8, alignItems: "center" }}>
              <input
                type="checkbox"
                name="platforms"
                value={p}
                id={i === 0 ? `${id}-platforms` : undefined}
                checked={v.platforms.includes(p)}
                onChange={(e) => {
                  const next = { ...v, platforms: e.target.checked ? [...v.platforms, p] : v.platforms.filter((x) => x !== p) };
                  setV(next);
                  if (checked) setClientErrors(validateCampaign(next, Date.now(), limits));
                }}
              />
              <PlatformIcon platform={p} size={18} /> {p}
            </label>
          ))}
        </div>
        <p id={`${id}-platforms-msg`} className={errors.platforms ? styles.error : styles.hint}>
          {errors.platforms ??
            (v.platforms.some(isManual)
              ? "One rate for every platform. TikTok, Instagram and Facebook views are verified from the creator's insights screenshots."
              : "One rate for every platform you choose.")}
        </p>
      </fieldset>

      {field("guidelines", "Content requirements", <textarea rows={4} {...props("guidelines")} />, "One per line, e.g. required wording, links, minimum length.")}
      {field("eligibility", "Who can join", <textarea rows={3} {...props("eligibility")} />, "One per line.")}
      {field("prohibited", "Prohibited content", <textarea rows={3} {...props("prohibited")} />, "Optional. One per line.")}
      {field(
        "assets",
        "Content to use",
        <textarea rows={3} placeholder="Logo pack - https://drive.google.com/…" {...props("assets")} />,
        "Optional. Links to logos, clips or a Google Drive folder, one per line. Only creators you approve see them. You can change them later.",
      )}

      <div className="btn-row">
        <button type="submit" name="intent" value="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Saving…" : "Submit for approval"}
        </button>
        <button type="submit" name="intent" value="draft" className="btn btn-secondary" disabled={pending}>
          Save as draft
        </button>
      </div>
      <div role="status" aria-live="polite">
        {checked && Object.keys(errors).length > 0 && <p className={styles.error}>Please fix the highlighted fields.</p>}
        {state?.error && <p className={styles.error}>{state.error}</p>}
      </div>
    </form>
  );
}
