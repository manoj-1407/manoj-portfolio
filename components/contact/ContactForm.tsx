"use client";

import { useState } from "react";
import { budgetRangeLabels, budgetRanges, projectTypeLabels, projectTypes } from "@/lib/validators/contact";
import { cn } from "@/lib/utils/cn";

type Status = "idle" | "submitting" | "success" | "error";

const fieldClass =
  "min-h-11 w-full border border-line bg-bg px-3 py-2 text-base outline-none transition-colors focus:border-accent disabled:opacity-60";

/**
 * Contact form (§3.10, §4.5). Validates on the server; this component only
 * renders state and posts JSON. Field errors returned by the API are shown
 * inline and wired up with `aria-describedby` / `aria-invalid`.
 */
export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [notice, setNotice] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());

    setStatus("submitting");
    setErrors({});
    setNotice("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const body = (await response.json().catch(() => null)) as {
        message?: string;
        error?: { message?: string; code?: string; fields?: Record<string, string> };
      } | null;

      if (response.ok) {
        setStatus("success");
        setNotice(body?.message ?? "Thank you — your message has been received.");
        form.reset();
        return;
      }

      setStatus("error");
      setErrors(body?.error?.fields ?? {});
      setNotice(
        body?.error?.message ??
          (response.status === 429
            ? "Too many messages from this connection. Please try again later."
            : "Something went wrong. Please email me directly."),
      );
    } catch {
      setStatus("error");
      setNotice("Network error. Please check your connection and try again.");
    }
  }

  if (status === "success") {
    return (
      <div role="status" className="border border-accent-2/60 bg-surface p-6">
        <p className="type-label mb-2 text-accent-2">Message sent</p>
        <p className="measure">{notice}</p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="type-mono mt-6 border border-line px-4 py-2 transition-colors hover:border-ink"
        >
          Send another message
        </button>
      </div>
    );
  }

  const busy = status === "submitting";

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <Field id="name" label="Your name" error={errors.name}>
        <input
          id="name"
          name="name"
          type="text"
          required
          maxLength={120}
          autoComplete="name"
          disabled={busy}
          aria-invalid={Boolean(errors.name) || undefined}
          aria-describedby={errors.name ? "name-error" : undefined}
          className={fieldClass}
        />
      </Field>

      <Field id="email" label="Email" error={errors.email}>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          disabled={busy}
          aria-invalid={Boolean(errors.email) || undefined}
          aria-describedby={errors.email ? "email-error" : undefined}
          className={fieldClass}
        />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="projectType" label="Project type" error={errors.projectType}>
          <select
            id="projectType"
            name="projectType"
            required
            defaultValue=""
            disabled={busy}
            aria-invalid={Boolean(errors.projectType) || undefined}
            aria-describedby={errors.projectType ? "projectType-error" : undefined}
            className={fieldClass}
          >
            <option value="" disabled>
              Choose one
            </option>
            {projectTypes.map((type) => (
              <option key={type} value={type}>
                {projectTypeLabels[type]}
              </option>
            ))}
          </select>
        </Field>

        <Field id="budgetRange" label="Budget (optional)" error={errors.budgetRange}>
          <select id="budgetRange" name="budgetRange" defaultValue="" disabled={busy} className={fieldClass}>
            <option value="">Prefer not to say</option>
            {budgetRanges.map((range) => (
              <option key={range} value={range}>
                {budgetRangeLabels[range]}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field id="message" label="What do you need?" error={errors.message}>
        <textarea
          id="message"
          name="message"
          required
          rows={7}
          minLength={10}
          maxLength={4000}
          disabled={busy}
          aria-invalid={Boolean(errors.message) || undefined}
          aria-describedby={errors.message ? "message-error" : undefined}
          className={cn(fieldClass, "py-3")}
        />
      </Field>

      {/* Honeypot (§4.5): hidden from users and assistive tech; bots fill it. */}
      <div className="hidden">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex min-h-11 items-center justify-center bg-accent px-5 text-[0.9375rem] font-medium tracking-tight text-bg transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {busy ? "Sending…" : "Send message"}
        </button>
        <p aria-live="polite" className="type-mono text-muted">
          {status === "error" ? notice : ""}
        </p>
      </div>
    </form>
  );
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="type-label">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="type-mono text-accent">
          {error}
        </p>
      )}
    </div>
  );
}
