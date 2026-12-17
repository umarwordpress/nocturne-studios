"use client";

import { useId, useState } from "react";
import {
  emptyContact,
  MESSAGE_MAX,
  roleOptions,
  validateContact,
  type ContactErrors,
  type ContactPayload,
} from "@/lib/contact-schema";
import styles from "./ContactForm.module.css";

type Field = keyof ContactPayload;
type Status =
  | { state: "idle" }
  | { state: "submitting" }
  | { state: "sent"; message: string }
  | { state: "error"; message: string };

const allTouched: Record<Field, boolean> = {
  name: true,
  email: true,
  role: true,
  company: true,
  message: true,
};

export default function ContactForm() {
  const id = useId();
  const [values, setValues] = useState<ContactPayload>(emptyContact);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [status, setStatus] = useState<Status>({ state: "idle" });

  const set = (field: Field) => (value: string) => {
    setValues((prev) => {
      const next = { ...prev, [field]: value };
      // Only re-check fields already blurred, so nobody is scolded mid-word.
      if (touched[field]) setErrors(validateContact(next));
      return next;
    });
  };

  const blur = (field: Field) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validateContact(values));
  };

  const err = (field: Field) => (touched[field] ? errors[field] : undefined);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const honeypot = new FormData(event.currentTarget).get("website");

    const found = validateContact(values);
    setErrors(found);
    setTouched(allTouched);
    if (Object.keys(found).length > 0) {
      setStatus({ state: "error", message: "Please fix the highlighted fields." });
      document.getElementById(`${id}-${Object.keys(found)[0]}`)?.focus();
      return;
    }

    setStatus({ state: "submitting" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, website: honeypot }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        setStatus({ state: "error", message: data.message ?? "Something went wrong. Please try again." });
        return;
      }
      setStatus({ state: "sent", message: data.message });
      setValues(emptyContact);
      setTouched({});
      setErrors({});
    } catch {
      setStatus({ state: "error", message: "Couldn't reach the server. Check your connection and try again." });
    }
  }

  if (status.state === "sent") {
    return (
      <div className={styles.sent} role="status">
        <h2>Message sent</h2>
        <p>{status.message}</p>
        <button type="button" className="btn btn-secondary" onClick={() => setStatus({ state: "idle" })}>
          Send another message
        </button>
      </div>
    );
  }

  const busy = status.state === "submitting";
  const fieldProps = (field: Field) => ({
    id: `${id}-${field}`,
    name: field,
    value: values[field],
    onBlur: blur(field),
    className: styles.input,
    "aria-invalid": Boolean(err(field)),
    "aria-describedby": err(field) ? `${id}-${field}-error` : undefined,
  });
  const errorText = (field: Field) =>
    err(field) && (
      <p className={styles.error} id={`${id}-${field}-error`}>
        {err(field)}
      </p>
    );

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <div className={styles.row}>
        <div className={styles.group}>
          <label htmlFor={`${id}-name`}>Name</label>
          <input {...fieldProps("name")} autoComplete="name" onChange={(e) => set("name")(e.target.value)} />
          {errorText("name")}
        </div>
        <div className={styles.group}>
          <label htmlFor={`${id}-email`}>Email</label>
          <input
            {...fieldProps("email")}
            type="email"
            autoComplete="email"
            onChange={(e) => set("email")(e.target.value)}
          />
          {errorText("email")}
        </div>
      </div>

      <div className={styles.row}>
        <div className={styles.group}>
          <label htmlFor={`${id}-role`}>I am a</label>
          <select {...fieldProps("role")} onChange={(e) => set("role")(e.target.value)}>
            <option value="">Choose one</option>
            {roleOptions.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
          {errorText("role")}
        </div>
        <div className={styles.group}>
          <label htmlFor={`${id}-company`}>
            Company or channel <span className={styles.optional}>(optional)</span>
          </label>
          <input
            {...fieldProps("company")}
            autoComplete="organization"
            onChange={(e) => set("company")(e.target.value)}
          />
          {errorText("company")}
        </div>
      </div>

      <div className={styles.group}>
        <label htmlFor={`${id}-message`}>Message</label>
        <textarea
          {...fieldProps("message")}
          rows={6}
          maxLength={MESSAGE_MAX}
          onChange={(e) => set("message")(e.target.value)}
        />
        <p className={`${styles.counter} num`}>
          {values.message.length} / {MESSAGE_MAX}
        </p>
        {errorText("message")}
      </div>

      {/* Honeypot: hidden from people and assistive tech; bots fill it in. */}
      <div className={styles.trap} aria-hidden="true">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <button type="submit" className={`btn btn-primary ${styles.submit}`} disabled={busy}>
        {busy ? "Sending…" : "Send message"}
      </button>

      <div aria-live="polite" role="status">
        {status.state === "error" && <p className={styles.banner}>{status.message}</p>}
      </div>
    </form>
  );
}
