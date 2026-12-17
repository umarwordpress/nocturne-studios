"use client";

import { startTransition, useActionState, useId, useState, useTransition } from "react";
import {
  joinCampaignAction,
  processWithdrawalAction,
  reviewEarningAction,
  requestWithdrawalAction,
  reviewViewReportAction,
  submitViewReportAction,
  reviewCampaignAction,
  reviewJoinAction,
  setCampaignSpentAction,
  updateCampaignAssetsAction,
  submitDraftAction,
  submitVideoAction,
  type ActionState,
} from "@/app/(app)/actions";
import { isManual, parseVideoUrl } from "@/lib/platforms";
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
  return <ActionButton run={() => joinCampaignAction(campaignId)} label="Join campaign" pendingLabel="Sending request…" />;
}

/** Approve / decline one creator's request to join a brand's campaign. */
export function JoinReviewButtons({ campaignId, creatorId, name }: { campaignId: string; creatorId: string; name: string }) {
  const [state, setState] = useState<ActionState>(null);
  const [pending, start] = useTransition();
  const decide = (d: "approve" | "reject") => start(async () => setState(await reviewJoinAction(campaignId, creatorId, d)));
  const off = pending || Boolean(state?.ok);
  return (
    <div className={styles.inline}>
      <button type="button" className="btn btn-primary" disabled={off} onClick={() => decide("approve")} aria-label={`Approve ${name}`}>
        Approve
      </button>
      <button type="button" className="btn btn-secondary" disabled={off} onClick={() => decide("reject")} aria-label={`Decline ${name}`}>
        Decline
      </button>
      <Result state={state} />
    </div>
  );
}

export function SubmitDraftButton({ campaignId }: { campaignId: string }) {
  return <ActionButton run={() => submitDraftAction(campaignId)} label="Submit for approval" pendingLabel="Submitting…" />;
}

/** Views + screenshot inputs shared by the submit form and the update-views form. */
function ViewProofFields({ id, fe, defaultViews }: { id: string; fe: Record<string, string>; defaultViews?: string }) {
  return (
    <div className={styles.row}>
      <div className={styles.field}>
        <label htmlFor={`${id}-v`}>Current views</label>
        <input
          id={`${id}-v`}
          name="views"
          inputMode="numeric"
          required
          defaultValue={defaultViews}
          className={`${styles.input} num`}
          aria-invalid={Boolean(fe.views)}
          aria-describedby={`${id}-v-msg`}
        />
        <p id={`${id}-v-msg`} className={fe.views ? styles.error : styles.hint}>
          {fe.views ?? "Exactly as shown in your insights."}
        </p>
      </div>
      <div className={`${styles.field} ${styles.grow}`}>
        <label htmlFor={`${id}-p`}>Insights screenshot</label>
        <input
          id={`${id}-p`}
          name="proof"
          type="file"
          required
          accept="image/png,image/jpeg,image/webp"
          className={styles.input}
          aria-invalid={Boolean(fe.proof)}
          aria-describedby={`${id}-p-msg`}
        />
        <p id={`${id}-p-msg`} className={fe.proof ? styles.error : styles.hint}>
          {fe.proof ?? "PNG, JPEG or WebP, up to 3 MB. The view count and video must be visible."}
        </p>
      </div>
    </div>
  );
}

export function SubmitVideoForm({ campaigns }: { campaigns: { id: string; title: string; platforms: string[] }[] }) {
  const id = useId();
  const [state, run, pending] = useActionState(submitVideoAction, null);
  const fe = state?.fieldErrors ?? {};
  const [url, setUrl] = useState(state?.values?.url ?? "");
  const [campaignId, setCampaignId] = useState(state?.values?.campaignId ?? campaigns[0]?.id);
  const parsed = url ? parseVideoUrl(url) : null;
  const manual = parsed && !("error" in parsed) && isManual(parsed.platform);
  const accepts = campaigns.find((c) => c.id === campaignId)?.platforms ?? [];
  // After a successful submit, clear the link for the next video (state derived during render, not in an effect).
  const [handled, setHandled] = useState<ActionState>(null);
  if (state?.ok && state !== handled) {
    setHandled(state);
    setUrl("");
  }

  if (!campaigns.length) {
    return <p className={styles.hint}>Join an active campaign to submit a video.</p>;
  }

  // Submit by hand so React doesn't reset the form: a failed submit keeps the link and campaign as typed.
  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => run(data));
  }

  return (
    <form onSubmit={onSubmit} className={styles.form}>
      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor={`${id}-c`}>Campaign</label>
          <select
            id={`${id}-c`}
            name="campaignId"
            className={styles.input}
            aria-invalid={Boolean(fe.campaignId)}
            value={campaignId}
            onChange={(e) => setCampaignId(e.target.value)}
          >
            {campaigns.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>
        <div className={`${styles.field} ${styles.grow}`}>
          <label htmlFor={`${id}-u`}>Video link</label>
          <input
            id={`${id}-u`}
            name="url"
            type="url"
            inputMode="url"
            required
            placeholder="https://…"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className={styles.input}
            aria-invalid={Boolean(fe.url)}
            aria-describedby={`${id}-msg`}
          />
        </div>
        {!manual && (
          <button type="submit" className={`btn btn-primary ${styles.submit}`} disabled={pending}>
            {pending ? "Submitting…" : "Submit video"}
          </button>
        )}
      </div>
      <p id={`${id}-msg`} className={fe.url || fe.campaignId ? styles.error : styles.hint}>
        {fe.url ??
          fe.campaignId ??
          `This campaign accepts ${accepts.join(", ")}. The video must be public, on your own account, and follow the brief. Only views after you submit count.`}
      </p>
      {manual && (
        <>
          <p className={styles.hint}>
            {parsed.platform} doesn&apos;t share view counts with us automatically. Add your current views and a screenshot of
            the video&apos;s insights; this is the starting point your earnings are measured from.
          </p>
          <ViewProofFields id={id} fe={fe} defaultViews={state?.values?.views} />
          <div>
            <button type="submit" className="btn btn-primary" disabled={pending}>
              {pending ? "Submitting…" : "Submit video"}
            </button>
          </div>
        </>
      )}
      <Result state={state} />
    </form>
  );
}

export function ViewReportForm({ videos }: { videos: { id: string; label: string }[] }) {
  const id = useId();
  const [state, run, pending] = useActionState(submitViewReportAction, null);
  const fe = state?.fieldErrors ?? {};

  return (
    <form action={run} className={styles.form} key={state?.ok}>
      <div className={styles.field}>
        <label htmlFor={`${id}-s`}>Video</label>
        <select id={`${id}-s`} name="submissionId" className={styles.input} defaultValue={state?.values?.submissionId} aria-invalid={Boolean(fe.submissionId)}>
          {videos.map((v) => (
            <option key={v.id} value={v.id}>
              {v.label}
            </option>
          ))}
        </select>
        {fe.submissionId && <p className={styles.error}>{fe.submissionId}</p>}
      </div>
      <ViewProofFields id={id} fe={fe} />
      <div>
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Sending…" : "Send for verification"}
        </button>
      </div>
      <Result state={state} />
    </form>
  );
}

export function ViewReportReview({ reportId }: { reportId: string }) {
  const id = useId();
  const [state, run, pending] = useActionState(reviewViewReportAction, null);
  const [rejecting, setRejecting] = useState(false);

  if (state?.ok) return <Result state={state} />;

  return (
    <form action={run} className={`${styles.form} ${styles.review}`}>
      <input type="hidden" name="reportId" value={reportId} />
      {rejecting && (
        <div className={styles.field}>
          <label htmlFor={`${id}-r`}>Reason (the creator sees this)</label>
          <input
            id={`${id}-r`}
            name="reason"
            required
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
              {pending ? "Saving…" : "Approve views"}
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

/** Approve / reject-with-reason form. Defaults to campaign review; pass another admin action and its id field to reuse it. */
export function ReviewActions({
  entityId,
  subject,
  action = reviewCampaignAction,
  idName = "campaignId",
}: {
  entityId: string;
  subject: string;
  action?: (state: ActionState, form: FormData) => Promise<ActionState>;
  idName?: string;
}) {
  const id = useId();
  const [state, run, pending] = useActionState(action, null);
  const [rejecting, setRejecting] = useState(false);

  if (state?.ok) return <Result state={state} />;

  return (
    <form action={run} className={`${styles.form} ${styles.review}`}>
      <input type="hidden" name={idName} value={entityId} />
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

/** Approve at the calculated amount, adjust to another amount, or reject. Adjust and reject need a reason. */
export function EarningReview({ submissionId, amountLabel }: { submissionId: string; amountLabel: string }) {
  const id = useId();
  const [state, run, pending] = useActionState(reviewEarningAction, null);
  const [mode, setMode] = useState<"adjust" | "reject" | null>(null);

  if (state?.ok) return <Result state={state} />;
  const fe = state?.fieldErrors;

  return (
    <form action={run} className={`${styles.form} ${styles.review}`}>
      <input type="hidden" name="submissionId" value={submissionId} />
      {mode === "adjust" && (
        <div className={styles.field}>
          <label htmlFor={`${id}-a`}>New amount ({amountLabel})</label>
          <input
            id={`${id}-a`}
            name="amount"
            inputMode="decimal"
            required
            className={styles.input}
            aria-invalid={Boolean(fe?.amount)}
            aria-describedby={fe?.amount ? `${id}-ae` : undefined}
          />
          {fe?.amount && (
            <p id={`${id}-ae`} className={styles.error}>
              {fe.amount}
            </p>
          )}
        </div>
      )}
      {mode && (
        <div className={styles.field}>
          <label htmlFor={`${id}-r`}>Reason (the creator sees this)</label>
          <input
            id={`${id}-r`}
            name="reason"
            required
            className={styles.input}
            aria-invalid={Boolean(fe?.reason)}
            aria-describedby={fe?.reason ? `${id}-re` : undefined}
          />
          {fe?.reason && (
            <p id={`${id}-re`} className={styles.error}>
              {fe.reason}
            </p>
          )}
        </div>
      )}
      <div className="btn-row">
        {mode ? (
          <>
            <button type="submit" name="decision" value={mode} className="btn btn-primary" disabled={pending}>
              {pending ? "Saving…" : mode === "adjust" ? "Confirm amount" : "Confirm rejection"}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setMode(null)}>
              Cancel
            </button>
          </>
        ) : (
          <>
            <button type="submit" name="decision" value="approve" className="btn btn-primary" disabled={pending}>
              {pending ? "Saving…" : "Approve"}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setMode("adjust")}>
              Adjust…
            </button>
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

/** Admin: budget, people, views and videos from before or outside the platform. */
export function CampaignNumbersForm({
  campaignId,
  currency,
  values,
}: {
  campaignId: string;
  currency: string;
  values: { spent: string; participants: number; reported: number; eligible: number; videos: number };
}) {
  const id = useId();
  const [state, run, pending] = useActionState(setCampaignSpentAction, null);
  const fe = state?.fieldErrors ?? {};
  const fields = [
    { name: "spent", label: `Budget already used (${currency})`, value: values.spent, mode: "decimal" as const },
    { name: "participants", label: "Participants", value: values.participants },
    { name: "reported", label: "Reported views", value: values.reported },
    { name: "eligible", label: "Eligible views", value: values.eligible },
    { name: "videos", label: "Videos submitted", value: values.videos },
  ];
  return (
    <form action={run} className={styles.form}>
      <input type="hidden" name="campaignId" value={campaignId} />
      <div className={`${styles.row} ${styles.rowTop}`}>
        {fields.map((f) => (
          <div key={f.name} className={styles.field}>
            <label htmlFor={`${id}-${f.name}`}>{f.label}</label>
            <input
              id={`${id}-${f.name}`}
              name={f.name}
              inputMode={f.mode ?? "numeric"}
              defaultValue={f.value || ""}
              required={f.name === "spent"}
              placeholder={f.name === "spent" ? undefined : "Auto"}
              className={styles.input}
              aria-invalid={Boolean(fe[f.name])}
              aria-describedby={fe[f.name] ? `${id}-${f.name}-e` : undefined}
            />
            {fe[f.name] && (
              <p id={`${id}-${f.name}-e`} className={styles.error}>
                {fe[f.name]}
              </p>
            )}
          </div>
        ))}
      </div>
      <p className={styles.hint}>
        These are added to what happens on the platform. Leave a count empty to estimate it: eligible views from the
        amount at the campaign rate, reported views equal to eligible, one participant per ~5,000 views, one video per
        participant.
      </p>
      <div>
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Saving…" : "Save numbers"}
        </button>
      </div>
      <Result state={state} />
    </form>
  );
}

/** Brand: links to logos, clips or a Drive folder that approved creators may use. */
export function CampaignAssetsForm({ campaignId, assets }: { campaignId: string; assets: string[] }) {
  const id = useId();
  const [state, run, pending] = useActionState(updateCampaignAssetsAction, null);
  const err = state?.fieldErrors?.assets;
  return (
    <form action={run} className={styles.form}>
      <input type="hidden" name="campaignId" value={campaignId} />
      <div className={styles.field}>
        <label htmlFor={`${id}-a`}>Links, one per line</label>
        <textarea
          id={`${id}-a`}
          name="assets"
          rows={4}
          defaultValue={assets.join("\n")}
          placeholder="Logo pack - https://drive.google.com/…"
          className={styles.input}
          aria-invalid={Boolean(err)}
          aria-describedby={`${id}-m`}
        />
        <p id={`${id}-m`} className={err ? styles.error : styles.hint}>
          {err ?? "Add a label before the link if you like. Make Drive folders viewable by anyone with the link."}
        </p>
      </div>
      <div>
        <button type="submit" className="btn btn-secondary" disabled={pending}>
          {pending ? "Saving…" : "Save content"}
        </button>
      </div>
      <Result state={state} />
    </form>
  );
}
