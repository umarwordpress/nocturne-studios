"use client";

import { startTransition, useActionState, useId, useState, useSyncExternalStore } from "react";
import type { ActionState } from "@/app/(app)/actions";
import { setTheme, themeStore, type ThemePref } from "@/lib/theme";
import styles from "./Settings.module.css";

// ---------- Profile ----------

export type FieldDef = {
  key: string;
  label: string;
  type?: "text" | "email" | "tel" | "url" | "textarea" | "select";
  options?: string[];
  required?: boolean;
  readOnly?: boolean;
  help?: string;
  autoComplete?: string;
  maxLength?: number;
  half?: boolean;
};

const PHONE = /^\+?[0-9 ()-]{7,20}$/;

function validateField(f: FieldDef, raw: string): string | null {
  const v = raw.trim();
  if (f.readOnly) return null;
  if (f.required && !v) return `${f.label} is required.`;
  if (!v) return null;
  if (f.maxLength && v.length > f.maxLength) return `Keep it under ${f.maxLength} characters.`;
  if (f.type === "tel" && !PHONE.test(v)) return "Use digits, spaces and an optional + (e.g. +92 300 1234567).";
  if (f.type === "url") {
    try {
      const u = new URL(v);
      if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error();
    } catch {
      return "Enter a full web address starting with https://";
    }
  }
  if (f.type === "text" && f.required && v.length < 2) return "That looks too short.";
  return null;
}

export function ProfileForm({
  fields,
  initial,
  verifiedEmail,
  action,
}: {
  fields: FieldDef[];
  initial: Record<string, string>;
  verifiedEmail?: boolean;
  action: (state: ActionState, form: FormData) => Promise<ActionState>;
}) {
  const id = useId();
  const [values, setValues] = useState(initial);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const [state, run, pending] = useActionState(action, null);
  const [base, setBase] = useState(initial);
  const errors = { ...clientErrors, ...(state?.fieldErrors ?? {}) };
  const dirty = fields.some((f) => values[f.key] !== base[f.key]);

  // After a successful save, the saved values become the new baseline.
  const [lastOk, setLastOk] = useState<ActionState>(null);
  if (state?.ok && state !== lastOk) {
    setLastOk(state);
    setBase(values);
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    const found: Record<string, string> = {};
    for (const f of fields) {
      const err = validateField(f, values[f.key] ?? "");
      if (err) found[f.key] = err;
    }
    // Submit by hand: a <form action> is reset by React after it runs, which snaps controlled selects to their first option.
    e.preventDefault();
    setClientErrors(found);
    const first = Object.keys(found)[0];
    if (first) document.getElementById(`${id}-${first}`)?.focus();
    else {
      const data = new FormData(e.currentTarget);
      startTransition(() => run(data));
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className={styles.form}>
      <div className={styles.grid}>
        {fields.map((f) => {
          const err = errors[f.key];
          const common = {
            id: `${id}-${f.key}`,
            name: f.key,
            value: values[f.key] ?? "",
            readOnly: f.readOnly,
            autoComplete: f.autoComplete,
            maxLength: f.maxLength,
            className: styles.input,
            "aria-invalid": Boolean(err),
            "aria-describedby": err || f.help ? `${id}-${f.key}-msg` : undefined,
            onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
              setValues((v) => ({ ...v, [f.key]: e.target.value }));
              if (clientErrors[f.key])
                setClientErrors((prev) => {
                  const next = { ...prev };
                  delete next[f.key];
                  return next;
                });
            },
          };
          return (
            <div key={f.key} className={`${styles.field} ${f.half ? "" : styles.full}`}>
              <label htmlFor={common.id}>
                {f.label}
                {!f.required && !f.readOnly && <span className={styles.optional}> (optional)</span>}
                {f.type === "email" && verifiedEmail && <span className={styles.verified}>Verified</span>}
              </label>
              {f.type === "textarea" ? (
                <textarea rows={3} {...common} />
              ) : f.type === "select" ? (
                <select {...common} disabled={f.readOnly}>
                  {f.options!.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              ) : (
                <input type={f.type ?? "text"} {...common} />
              )}
              {(err || f.help) && (
                <p id={`${id}-${f.key}-msg`} className={err ? styles.error : styles.hint}>
                  {err ?? f.help}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className={styles.actions}>
        <button type="submit" className="btn btn-primary" disabled={!dirty || pending}>
          {pending ? "Saving…" : "Save changes"}
        </button>
        {dirty && !pending && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setValues(base);
              setClientErrors({});
            }}
          >
            Discard
          </button>
        )}
      </div>
      <div role="status" aria-live="polite">
        {state?.ok && !dirty && <p className={`${styles.notice} ${styles.saved}`}>{state.ok}</p>}
        {state?.error && <p className={styles.error}>{state.error}</p>}
      </div>
    </form>
  );
}

// ---------- Appearance (really saved, on this device) ----------

const themes: { value: ThemePref; label: string; note: string }[] = [
  { value: "light", label: "Light", note: "Default" },
  { value: "dark", label: "Dark", note: "Dim surfaces" },
  { value: "system", label: "System", note: "Follows your device" },
];

export function AppearanceSettings() {
  const pref = useSyncExternalStore(themeStore.subscribe, themeStore.get, themeStore.getServer);
  return (
    <fieldset className={styles.themes}>
      <legend className="visually-hidden">Theme</legend>
      {themes.map((t) => (
        <label key={t.value} className={styles.themeCard} data-checked={pref === t.value || undefined}>
          <input
            type="radio"
            name="theme"
            value={t.value}
            checked={pref === t.value}
            onChange={() => setTheme(t.value)}
            className="visually-hidden"
          />
          <span className={`${styles.swatch} ${styles["swatch-" + t.value]}`} aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className={styles.themeLabel}>{t.label}</span>
          <span className={styles.hint}>{t.note}</span>
        </label>
      ))}
    </fieldset>
  );
}


// ---------- Brand logo ----------

/** Upload or remove the brand logo. PNG, JPG or WebP up to 1 MB; the server re-checks the bytes. */
export function BrandLogoForm({
  logoUrl,
  initials,
  upload,
  remove,
}: {
  logoUrl: string | null;
  initials: string;
  upload: (state: ActionState, form: FormData) => Promise<ActionState>;
  remove: () => Promise<ActionState>;
}) {
  const id = useId();
  const [state, run, pending] = useActionState(upload, null);
  const [removed, setRemoved] = useState<ActionState>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [clientError, setClientError] = useState<string | null>(null);
  const err = clientError ?? state?.fieldErrors?.logo ?? state?.error;
  const shown = preview ?? logoUrl;

  function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    setClientError(null);
    setPreview(null);
    if (!f) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(f.type)) setClientError("Choose a PNG, JPG or WebP image.");
    else if (f.size > 1024 * 1024) setClientError("The logo must be 1 MB or smaller.");
    else setPreview(URL.createObjectURL(f));
  }

  return (
    <form action={run} className={styles.logoForm}>
      <span className={styles.logoPreview} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element -- local preview or same-origin logo */}
        {shown ? <img src={shown} alt="" /> : initials}
      </span>
      <div className={styles.logoControls}>
        <label htmlFor={`${id}-logo`}>Logo file</label>
        <input
          id={`${id}-logo`}
          name="logo"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={onPick}
          aria-invalid={Boolean(err)}
          aria-describedby={`${id}-logo-msg`}
        />
        <p id={`${id}-logo-msg`} className={err ? styles.error : styles.hint}>
          {err ?? "PNG, JPG or WebP, up to 1 MB. A square image works best."}
        </p>
        <div className={styles.actions}>
          <button type="submit" className="btn btn-primary" disabled={pending || !preview}>
            {pending ? "Uploading…" : "Upload logo"}
          </button>
          {logoUrl && (
            <button
              type="button"
              className="btn btn-secondary"
              disabled={pending}
              onClick={() => startTransition(async () => setRemoved(await remove()))}
            >
              Remove
            </button>
          )}
        </div>
        <div role="status" aria-live="polite">
          {(state?.ok || removed?.ok) && <p className={`${styles.notice} ${styles.saved}`}>{state?.ok ?? removed?.ok}</p>}
        </div>
      </div>
    </form>
  );
}
