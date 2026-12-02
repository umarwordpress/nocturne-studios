"use client";

import { useActionState, useId, useState } from "react";
import { createCampaignAction } from "@/app/(app)/actions";
import {
  emptyCampaign,
  MAX_DAYS,
  MIN_DAYS,
  pkt,
  validateCampaign,
  type CampaignErrors,
  type CampaignValues,
} from "@/lib/campaign-schema";
import { parseMoneyToMinor } from "@/lib/earnings";
import { formatDateTime, formatMoney, formatNumber } from "@/lib/format";
import styles from "./Forms.module.css";

type Key = keyof CampaignValues;

export default function CampaignForm() {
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
    if (checked) setClientErrors(validateCampaign(next, Date.now()));
  };

  const rate = parseMoneyToMinor(v.rate);
  const budget = parseMoneyToMinor(v.budget);
  const coverage = rate && budget ? Math.floor((budget * 1000) / rate) : null;

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    setChecked(true);
    const found = validateCampaign(v, Date.now());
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
  const props = (k: Key) => ({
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
        {field("rate", `Rate per 1,000 eligible views (${v.currency})`, <input inputMode="decimal" {...props("rate")} className={`${styles.input} num`} />)}
        {field("budget", `Total budget (${v.currency})`, <input inputMode="decimal" {...props("budget")} className={`${styles.input} num`} />)}
        {field("cap", "Cap per video (views)", <input inputMode="numeric" {...props("cap")} className={`${styles.input} num`} />, "Optional")}
      </div>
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
          !Number.isNaN(pkt(v.endsAt)) ? `Ends ${formatDateTime(new Date(pkt(v.endsAt)).toISOString())}` : `${MIN_DAYS}–${MAX_DAYS} days`,
        )}
      </div>

      <div className={styles.field}>
        <span style={{ fontSize: "var(--fs-sm)", fontWeight: 600 }}>Platforms</span>
        <label style={{ fontWeight: 400, display: "flex", gap: 8, alignItems: "center" }}>
          <input type="checkbox" checked readOnly disabled /> YouTube
        </label>
        <p className={styles.hint}>TikTok, Instagram and Facebook will be added once their official APIs are connected.</p>
      </div>

      {field("guidelines", "Content requirements", <textarea rows={4} {...props("guidelines")} />, "One per line, e.g. required wording, links, minimum length.")}
      {field("eligibility", "Who can join", <textarea rows={3} {...props("eligibility")} />, "One per line.")}
      {field("prohibited", "Prohibited content", <textarea rows={3} {...props("prohibited")} />, "Optional. One per line.")}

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
