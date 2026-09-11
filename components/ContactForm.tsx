"use client";

import { useEffect, useId, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { budgetOptions, serviceOptions } from "@/lib/site-data";
import {
  emptyContact,
  MESSAGE_MAX,
  validateContact,
  type ContactErrors,
  type ContactPayload,
} from "@/lib/contact-schema";
import styles from "./ContactForm.module.css";

type Status =
  | { state: "idle" }
  | { state: "submitting" }
  | { state: "redirecting" }
  | { state: "error"; message: string };

export default function ContactForm() {
  const id = useId();
  const router = useRouter();

  // Warm the thank-you route so the redirect after submit is instant.
  useEffect(() => {
    router.prefetch("/thank-you");
  }, [router]);

  const [values, setValues] = useState<ContactPayload>(emptyContact);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof ContactPayload, boolean>>>({});
  const [status, setStatus] = useState<Status>({ state: "idle" });

  const set = (field: keyof ContactPayload) => (value: string) => {
    setValues((prev) => {
      const next = { ...prev, [field]: value };
      // Re-validate a field only once it has been blurred, so the form doesn't
      // shout at someone still typing their first character.
      if (touched[field]) setErrors(validateContact(next));
      return next;
    });
  };

  const blur = (field: keyof ContactPayload) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validateContact(values));
  };

  const showError = (field: keyof ContactPayload) =>
    touched[field] && errors[field] ? errors[field] : undefined;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const found = validateContact(values);
    setErrors(found);
    setTouched({
      firstName: true,
      lastName: true,
      email: true,
      company: true,
      service: true,
      budget: true,
      message: true,
    });

    if (Object.keys(found).length > 0) {
      setStatus({ state: "error", message: "Please fix the highlighted fields and try again." });
      const first = document.getElementById(`${id}-${Object.keys(found)[0]}`);
      first?.focus();
      return;
    }

    setStatus({ state: "submitting" });

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        setStatus({ state: "error", message: data.message ?? "Something went wrong." });
        return;
      }

      // Hand the first name to the thank-you page, then send them there.
      try {
        sessionStorage.setItem("nocturne:firstName", values.firstName.trim());
      } catch {
        // Storage blocked — the thank-you page falls back to a generic greeting.
      }

      setStatus({ state: "redirecting" });
      setValues(emptyContact);
      setTouched({});
      setErrors({});
      router.push("/thank-you");
    } catch {
      setStatus({
        state: "error",
        message: "Couldn't reach the server. Check your connection and try again.",
      });
    }
  }

  const messageLength = values.message.length;
  const busy = status.state === "submitting" || status.state === "redirecting";

  return (
    <section className={styles.section} id="contact">
      <div className={styles.inner}>
        <p className="section-tag">Get In Touch</p>
        <h2>
          Start Your
          <br />
          Campaign
        </h2>
        <p className="section-desc" style={{ marginBottom: 0 }}>
          Tell us about your game or brand, and we&apos;ll put together a custom strategy within 48
          hours.
        </p>

        <form onSubmit={onSubmit} noValidate>
          <div className={styles.grid}>
            <Field
              id={`${id}-firstName`}
              label="First Name"
              placeholder="John"
              value={values.firstName}
              onChange={set("firstName")}
              onBlur={blur("firstName")}
              error={showError("firstName")}
              autoComplete="given-name"
            />
            <Field
              id={`${id}-lastName`}
              label="Last Name"
              placeholder="Doe"
              value={values.lastName}
              onChange={set("lastName")}
              onBlur={blur("lastName")}
              error={showError("lastName")}
              autoComplete="family-name"
            />
            <Field
              id={`${id}-email`}
              label="Email"
              type="email"
              placeholder="you@studio.com"
              value={values.email}
              onChange={set("email")}
              onBlur={blur("email")}
              error={showError("email")}
              autoComplete="email"
            />
            <Field
              id={`${id}-company`}
              label="Company / Studio"
              optional
              placeholder="Pixel Forge Studios"
              value={values.company}
              onChange={set("company")}
              onBlur={blur("company")}
              error={showError("company")}
              autoComplete="organization"
            />

            <div className={styles.group}>
              <label className={styles.label} htmlFor={`${id}-service`}>
                Service Needed
              </label>
              <select
                id={`${id}-service`}
                name="service"
                className={`${styles.input} ${showError("service") ? styles.invalid : ""}`}
                value={values.service}
                onChange={(e) => set("service")(e.target.value)}
                onBlur={blur("service")}
                aria-invalid={Boolean(showError("service"))}
                aria-describedby={showError("service") ? `${id}-service-error` : undefined}
              >
                <option value="">Select a service...</option>
                {serviceOptions.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
              {showError("service") && (
                <p className={styles.error} id={`${id}-service-error`}>
                  {showError("service")}
                </p>
              )}
            </div>

            <div className={styles.group}>
              <label className={styles.label} htmlFor={`${id}-budget`}>
                Monthly Budget <span className={styles.optional}>(optional)</span>
              </label>
              <select
                id={`${id}-budget`}
                name="budget"
                className={styles.input}
                value={values.budget}
                onChange={(e) => set("budget")(e.target.value)}
              >
                <option value="">Select range...</option>
                {budgetOptions.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </div>

            <div className={`${styles.group} ${styles.full}`}>
              <label className={styles.label} htmlFor={`${id}-message`}>
                Tell us about your project
              </label>
              <textarea
                id={`${id}-message`}
                name="message"
                className={`${styles.input} ${showError("message") ? styles.invalid : ""}`}
                placeholder="Describe your game, current audience size, goals, and any specific platforms you want to focus on..."
                value={values.message}
                onChange={(e) => set("message")(e.target.value)}
                onBlur={blur("message")}
                maxLength={MESSAGE_MAX}
                aria-invalid={Boolean(showError("message"))}
                aria-describedby={showError("message") ? `${id}-message-error` : undefined}
              />
              <p className={`${styles.counter} ${messageLength > MESSAGE_MAX ? styles.over : ""}`}>
                {messageLength} / {MESSAGE_MAX}
              </p>
              {showError("message") && (
                <p className={styles.error} id={`${id}-message-error`}>
                  {showError("message")}
                </p>
              )}
            </div>
          </div>

          <motion.button
            type="submit"
            className={styles.submit}
            disabled={busy}
            whileHover={busy ? undefined : { y: -3 }}
            whileTap={busy ? undefined : { scale: 0.985 }}
            transition={{ type: "spring", stiffness: 400, damping: 28 }}
          >
            {busy && <span className={styles.spinner} aria-hidden="true" />}
            {status.state === "submitting"
              ? "Sending…"
              : status.state === "redirecting"
                ? "Sent — taking you through…"
                : "Send Message — Let's Level Up Together"}
          </motion.button>

          {/* aria-live so the outcome is announced, not just shown. */}
          <div aria-live="polite" role="status">
            {status.state === "redirecting" && (
              <p className={`${styles.banner} ${styles.success}`}>
                <span aria-hidden="true">✓</span>
                Message sent — redirecting you now.
              </p>
            )}
            {status.state === "error" && (
              <p className={`${styles.banner} ${styles.failure}`}>
                <span aria-hidden="true">!</span>
                {status.message}
              </p>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}

type FieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string;
  placeholder?: string;
  type?: string;
  optional?: boolean;
  autoComplete?: string;
};

function Field({
  id,
  label,
  value,
  onChange,
  onBlur,
  error,
  placeholder,
  type = "text",
  optional,
  autoComplete,
}: FieldProps) {
  return (
    <div className={styles.group}>
      <label className={styles.label} htmlFor={id}>
        {label}
        {optional && <span className={styles.optional}>(optional)</span>}
      </label>
      <input
        id={id}
        name={id.split("-").pop()}
        type={type}
        className={`${styles.input} ${error ? styles.invalid : ""}`}
        placeholder={placeholder}
        value={value}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && (
        <p className={styles.error} id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}
