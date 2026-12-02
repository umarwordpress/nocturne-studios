"use client";

import { useActionState, useId, useState } from "react";
import Link from "next/link";
import type { FormState } from "@/app/(app)/(auth)/actions";
import styles from "./Auth.module.css";

type Action = (state: FormState, form: FormData) => Promise<FormState>;

function Field({
  name,
  label,
  type = "text",
  autoComplete,
  error,
  hint,
  defaultValue,
}: {
  name: string;
  label: string;
  type?: string;
  autoComplete?: string;
  error?: string;
  hint?: string;
  defaultValue?: string;
}) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        defaultValue={defaultValue}
        className={styles.input}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? `${id}-msg` : undefined}
        required
      />
      {(error || hint) && (
        <p id={`${id}-msg`} className={error ? styles.error : styles.hint}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

function Status({ state }: { state: FormState }) {
  return (
    <div role="status" aria-live="polite">
      {state?.error && <p className={styles.banner}>{state.error}</p>}
      {state?.ok && <p className={`${styles.banner} ${styles.ok}`}>{state.ok}</p>}
    </div>
  );
}

export function LoginForm({ action, next, notice }: { action: Action; next?: string; notice?: string }) {
  const [state, run, pending] = useActionState(action, null);
  const v = state?.values ?? {};
  return (
    <form action={run} className={styles.form}>
      {notice && <p className={`${styles.banner} ${styles.ok}`}>{notice}</p>}
      <input type="hidden" name="next" value={next ?? ""} />
      <Field name="email" label="Email" type="email" autoComplete="email" defaultValue={v.email} />
      <Field name="password" label="Password" type="password" autoComplete="current-password" />
      <Link href="/forgot-password" className={styles.smallLink}>
        Forgot password?
      </Link>
      <button className={`btn btn-primary ${styles.submit}`} disabled={pending}>
        {pending ? "Logging in…" : "Log in"}
      </button>
      <Status state={state} />
    </form>
  );
}

export function RegisterForm({ action, initialRole }: { action: Action; initialRole: "creator" | "brand" }) {
  const [state, run, pending] = useActionState(action, null);
  const [role, setRole] = useState(initialRole);
  const fe = state?.fieldErrors ?? {};
  const v = state?.values ?? {};
  return (
    <form action={run} className={styles.form}>
      <fieldset className={styles.roles}>
        <legend>I&apos;m joining as</legend>
        {(["creator", "brand"] as const).map((r) => (
          <label key={r} className={styles.roleCard} data-checked={role === r || undefined}>
            <input
              type="radio"
              name="role"
              value={r}
              checked={role === r}
              onChange={() => setRole(r)}
              className="visually-hidden"
            />
            <strong>{r === "creator" ? "Creator" : "Brand"}</strong>
            <span>{r === "creator" ? "Join campaigns and earn" : "Run campaigns with creators"}</span>
          </label>
        ))}
        {fe.role && <p className={styles.error}>{fe.role}</p>}
      </fieldset>
      <Field
        name="name"
        label={role === "brand" ? "Your name (contact person)" : "Full name"}
        autoComplete="name"
        error={fe.name}
        defaultValue={v.name}
      />
      <Field name="email" label={role === "brand" ? "Work email" : "Email"} type="email" autoComplete="email" error={fe.email} defaultValue={v.email} />
      <Field
        name="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        error={fe.password}
        hint="At least 10 characters."
      />
      <label className={styles.check}>
        <input type="checkbox" name="terms" aria-invalid={Boolean(fe.terms)} defaultChecked={v.terms === "on"} />
        <span>
          I agree to the <a href="/terms">Terms of Service</a> and <a href="/privacy">Privacy Policy</a>.
        </span>
      </label>
      {fe.terms && <p className={styles.error}>{fe.terms}</p>}
      <button className={`btn btn-primary ${styles.submit}`} disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </button>
      <Status state={state} />
    </form>
  );
}

export function ForgotForm({ action }: { action: Action }) {
  const [state, run, pending] = useActionState(action, null);
  return (
    <form action={run} className={styles.form}>
      <Field name="email" label="Email" type="email" autoComplete="email" error={state?.fieldErrors?.email} defaultValue={state?.values?.email} />
      <button className={`btn btn-primary ${styles.submit}`} disabled={pending}>
        {pending ? "Sending…" : "Send reset link"}
      </button>
      <Status state={state} />
    </form>
  );
}

export function ResetForm({ action, token }: { action: Action; token: string }) {
  const [state, run, pending] = useActionState(action, null);
  const fe = state?.fieldErrors ?? {};
  return (
    <form action={run} className={styles.form}>
      <input type="hidden" name="token" value={token} />
      <Field name="password" label="New password" type="password" autoComplete="new-password" error={fe.password} hint="At least 10 characters." />
      <Field name="confirm" label="Confirm new password" type="password" autoComplete="new-password" error={fe.confirm} />
      <button className={`btn btn-primary ${styles.submit}`} disabled={pending}>
        {pending ? "Saving…" : "Set new password"}
      </button>
      <Status state={state} />
    </form>
  );
}

export function BrandOnboardingForm({ action }: { action: Action }) {
  const [state, run, pending] = useActionState(action, null);
  const fe = state?.fieldErrors ?? {};
  return (
    <form action={run} className={styles.form}>
      <Field name="brandName" label="Brand name" autoComplete="organization" error={fe.brandName} hint="Creators see this on your campaigns." defaultValue={state?.values?.brandName} />
      <div className={styles.field}>
        <label htmlFor="ob-website">
          Website <span className={styles.hint}>(optional)</span>
        </label>
        <input id="ob-website" name="website" type="url" placeholder="https://" className={styles.input} aria-invalid={Boolean(fe.website)} defaultValue={state?.values?.website} />
        {fe.website && <p className={styles.error}>{fe.website}</p>}
      </div>
      <button className={`btn btn-primary ${styles.submit}`} disabled={pending}>
        {pending ? "Saving…" : "Continue"}
      </button>
      <Status state={state} />
    </form>
  );
}
