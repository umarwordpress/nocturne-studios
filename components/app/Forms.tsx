"use client";

import { useActionState, useId, useState, useTransition } from "react";
import {
  joinCampaignAction,
  processWithdrawalAction,
  requestWithdrawalAction,
  reviewCampaignAction,
  submitDraftAction,
  submitVideoAction,
  type ActionState,
} from "@/app/(app)/actions";
import styles from "./Forms.module.css";

function Result({ state }: { state: ActionState }) {
  return (
    <div role="status" aria-live="polite">
      {state?.error && <p className={`${styles.notice} ${styles.bad}`}>{state.error}</p>}
      {state?.ok && <p className={`${styles.notice} ${styles.good}`}>{state.ok}</p>}
    </div>
  );
}

/** Button that runs a one-argument server action and shows its result. */
function ActionButton({
  run,
  label,
  pendingLabel,
}: {
  run: () => Promise<ActionState>;
  label: string;
  pendingLabel: string;
}) {
  const [state, setState] = useState<ActionState>(null);
  const [pending, start] = useTransition();
  return (
    <div>
      <button
        type="button"
        className="btn btn-primary"
        disabled={pending || Boolean(state?.ok)}
        onClick={() => start(async () => setState(await run()))}
      >
        {pending ? pendingLabel : label}
      </button>
      <Result state={state} />
    </div>
  );
}

export function JoinCampaignButton({ campaignId, disabledReason }: { campaignId: string; disabledReason?: string }) {
  if (disabledReason) return <p className={styles.hint}>{disabledReason}</p>;
  return <ActionButton run={() => joinCampaignAction(campaignId)} label="Join campaign" pendingLabel="Joining…" />;
}

export function SubmitDraftButton({ campaignId }: { campaignId: string }) {
  return <ActionButton run={() => submitDraftAction(campaignId)} label="Submit for approval" pendingLabel="Submitting…" />;
}

export function SubmitVideoForm({ campaigns }: { campaigns: { id: string; title: string }[] }) {
  const id = useId();
  const [state, run, pending] = useActionState(submitVideoAction, null);
  const fe = state?.fieldErrors ?? {};

  if (!campaigns.length) {
    return <p className={styles.hint}>Join an active campaign to submit a video.</p>;
  }

  return (
    <form action={run} className={styles.form}>
      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor={`${id}-c`}>Campaign</label>
          <select
            id={`${id}-c`}
            name="campaignId"
            className={styles.input}
            aria-invalid={Boolean(fe.campaignId)}
            defaultValue={state?.values?.campaignId}
          >
            {campaigns.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>
        <div className={`${styles.field} ${styles.grow}`}>
          <label htmlFor={`${id}-u`}>YouTube video link</label>
          <input
            id={`${id}-u`}
            name="url"
            type="url"
            inputMode="url"
            required
            placeholder="https://www.youtube.com/watch?v=…"
            defaultValue={state?.values?.url}
            className={styles.input}
            aria-invalid={Boolean(fe.url)}
            aria-describedby={`${id}-msg`}
          />
        </div>
        <button type="submit" className={`btn btn-primary ${styles.submit}`} disabled={pending}>
          {pending ? "Submitting…" : "Submit video"}
        </button>
      </div>
      <p id={`${id}-msg`} className={fe.url || fe.campaignId ? styles.error : styles.hint}>
        {fe.url ??
          fe.campaignId ??
          "The video must be public, on your own channel, and follow the brief. Only views after you submit count."}
      </p>
      <Result state={state} />
    </form>
  );
}

export function ReviewActions({ campaignId, subject }: { campaignId: string; subject: string }) {
  const id = useId();
  const [state, run, pending] = useActionState(reviewCampaignAction, null);
  const [rejecting, setRejecting] = useState(false);

  if (state?.ok) return <Result state={state} />;

  return (
    <form action={run} className={`${styles.form} ${styles.review}`}>
      <input type="hidden" name="campaignId" value={campaignId} />
      {rejecting && (
        <div className={styles.field}>
          <label htmlFor={`${id}-r`}>Reason for rejecting {subject}</label>
          <textarea
            id={`${id}-r`}
            name="reason"
            rows={3}
            required
            minLength={10}
            className={styles.input}
            aria-invalid={Boolean(state?.fieldErrors?.reason)}
            aria-describedby={state?.fieldErrors?.reason ? `${id}-e` : undefined}
          />
          {state?.fieldErrors?.reason && (
            <p id={`${id}-e`} className={styles.error}>
              {state.fieldErrors.reason}
            </p>
          )}
        </div>
      )}
      <div className="btn-row">
        {rejecting ? (
          <>
            <button type="submit" name="decision" value="reject" className="btn btn-primary" disabled={pending}>
              {pending ? "Saving…" : "Confirm rejection"}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setRejecting(false)}>
              Cancel
            </button>
          </>
        ) : (
          <>
            <button type="submit" name="decision" value="approve" className="btn btn-primary" disabled={pending}>
              {pending ? "Saving…" : "Approve"}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setRejecting(true)}>
              Reject…
            </button>
          </>
        )}
      </div>
      <Result state={state} />
    </form>
  );
}

export function WithdrawalRequestForm({
  wallets,
}: {
  wallets: { currency: "USD" | "PKR"; available: number; minimum: string; availableLabel: string }[];
}) {
  const id = useId();
  const [state, run, pending] = useActionState(requestWithdrawalAction, null);
  const fe = state?.fieldErrors ?? {};
  const [currency, setCurrency] = useState(state?.values?.currency ?? wallets[0]?.currency);
  const wallet = wallets.find((w) => w.currency === currency);

  return (
    <form action={run} className={styles.form}>
      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor={`${id}-c`}>Currency</label>
          <select id={`${id}-c`} name="currency" className={styles.input} value={currency} onChange={(e) => setCurrency(e.target.value as "USD" | "PKR")}>
            {wallets.map((w) => (
              <option key={w.currency} value={w.currency}>
                {w.currency}
              </option>
            ))}
          </select>
        </div>
        <div className={`${styles.field} ${styles.grow}`}>
          <label htmlFor={`${id}-a`}>Amount</label>
          <input
            id={`${id}-a`}
            name="amount"
            inputMode="decimal"
            required
            defaultValue={state?.values?.amount}
            className={styles.input}
            aria-invalid={Boolean(fe.amount)}
            aria-describedby={`${id}-msg`}
          />
        </div>
        <button type="submit" className={`btn btn-primary ${styles.submit}`} disabled={pending}>
          {pending ? "Sending…" : "Request withdrawal"}
        </button>
      </div>
      <p id={`${id}-msg`} className={fe.amount || fe.currency ? styles.error : styles.hint}>
        {fe.amount ?? fe.currency ?? (wallet ? `Available: ${wallet.availableLabel}. Minimum: ${wallet.minimum}.` : "")}
      </p>
      <Result state={state} />
    </form>
  );
}

export function WithdrawalAdminActions({ withdrawalId, status, subject }: { withdrawalId: string; status: string; subject: string }) {
  const id = useId();
  const [state, run, pending] = useActionState(processWithdrawalAction, null);
  const [mode, setMode] = useState<"paid" | "reject" | null>(null);

  if (state?.ok) return <Result state={state} />;

  return (
    <form action={run} className={`${styles.form} ${styles.review}`}>
      <input type="hidden" name="withdrawalId" value={withdrawalId} />
      {mode && (
        <div className={styles.field}>
          <label htmlFor={`${id}-n`}>
            {mode === "paid" ? `Transfer / transaction ID for ${subject}` : `Reason for rejecting ${subject}`}
          </label>
          <input
            id={`${id}-n`}
            name="note"
            required
            className={styles.input}
            aria-invalid={Boolean(state?.fieldErrors?.note)}
            aria-describedby={state?.fieldErrors?.note ? `${id}-e` : undefined}
          />
          {state?.fieldErrors?.note && (
            <p id={`${id}-e`} className={styles.error}>
              {state.fieldErrors.note}
            </p>
          )}
        </div>
      )}
      <div className="btn-row">
        {mode ? (
          <>
            <button type="submit" name="decision" value={mode} className="btn btn-primary" disabled={pending}>
              {pending ? "Saving…" : mode === "paid" ? "Confirm paid" : "Confirm rejection"}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setMode(null)}>
              Cancel
            </button>
          </>
        ) : (
          <>
            {status === "Pending" ? (
              <button type="submit" name="decision" value="approve" className="btn btn-primary" disabled={pending}>
                {pending ? "Saving…" : "Approve"}
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={() => setMode("paid")}>
                Mark paid…
              </button>
            )}
            <button type="button" className="btn btn-secondary" onClick={() => setMode("reject")}>
              Reject…
            </button>
          </>
        )}
      </div>
      <Result state={state} />
    </form>
  );
}
