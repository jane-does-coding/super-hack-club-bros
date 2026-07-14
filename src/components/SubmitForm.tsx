"use client";

import { useState, type FormEvent } from "react";
import { buttonClasses } from "@/lib/ui";

type Status = "idle" | "submitting" | "success" | "error";

const inputClasses =
  "w-full rounded-md border border-black/[.08] bg-transparent px-3 py-2 text-sm outline-none focus:border-black/30 dark:border-white/[.145] dark:focus:border-white/40";

function Field({
  label,
  name,
  as = "input",
  type = "text",
  required,
  rows,
  placeholder,
  min,
  step,
}: {
  label: string;
  name: string;
  as?: "input" | "textarea";
  type?: string;
  required?: boolean;
  rows?: number;
  placeholder?: string;
  min?: number;
  step?: number;
}) {
  return (
    <label className="flex flex-col gap-1 text-sm font-medium">
      {label}
      {as === "textarea" ? (
        <textarea
          name={name}
          required={required}
          rows={rows}
          placeholder={placeholder}
          className={inputClasses}
        />
      ) : (
        <input
          name={name}
          type={type}
          required={required}
          placeholder={placeholder}
          min={min}
          step={step}
          className={inputClasses}
        />
      )}
    </label>
  );
}

function Fieldset({
  legend,
  children,
}: {
  legend: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="mb-1 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        {legend}
      </legend>
      {children}
    </fieldset>
  );
}

export default function SubmitForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setError(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const imageUrls = String(formData.get("imageUrls") ?? "")
      .split("\n")
      .map((url) => url.trim())
      .filter(Boolean);

    try {
      const res = await fetch("/api/projects/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          description: formData.get("description"),
          repoUrl: formData.get("repoUrl"),
          demoUrl: formData.get("demoUrl"),
          imageUrls,
          firstName: formData.get("firstName"),
          lastName: formData.get("lastName"),
          githubProfile: formData.get("githubProfile"),
          hoursSpent: formData.get("hoursSpent"),
          email: formData.get("email"),
          addressLine1: formData.get("addressLine1"),
          addressCity: formData.get("addressCity"),
          addressState: formData.get("addressState"),
          addressZip: formData.get("addressZip"),
          addressCountry: formData.get("addressCountry"),
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(
          body.error ?? "Something went wrong. Please try again."
        );
      }

      setStatus("success");
      form.reset();
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800 dark:border-green-900 dark:bg-green-950 dark:text-green-300">
        Thanks! Your project was submitted and is pending review.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8">
      <Fieldset legend="Project">
        <Field label="Project name" name="name" required />
        <Field
          label="Description"
          name="description"
          as="textarea"
          rows={4}
          required
        />
        <Field
          label="Repo URL"
          name="repoUrl"
          type="url"
          placeholder="https://github.com/..."
        />
        <Field
          label="Demo URL"
          name="demoUrl"
          type="url"
          placeholder="https://..."
        />
        <Field
          label="Image URLs (one per line)"
          name="imageUrls"
          as="textarea"
          rows={3}
          placeholder="https://.../screenshot.png"
        />
        <Field
          label="Hours spent"
          name="hoursSpent"
          type="number"
          min={0}
          step={0.5}
          required
        />
        <Field
          label="GitHub profile"
          name="githubProfile"
          type="url"
          placeholder="https://github.com/yourusername"
          required
        />
      </Fieldset>

      <Fieldset legend="Contact">
        <Field label="First name" name="firstName" required />
        <Field label="Last name" name="lastName" required />
        <Field label="Email" name="email" type="email" required />
      </Fieldset>

      <Fieldset legend="Shipping address">
        <Field label="Address line 1" name="addressLine1" required />
        <Field label="City" name="addressCity" required />
        <Field label="State" name="addressState" required />
        <Field label="Zip code" name="addressZip" required />
        <Field label="Country" name="addressCountry" required />
      </Fieldset>

      {error && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        className={buttonClasses("primary", "w-full")}
      >
        {status === "submitting" ? "Submitting…" : "Submit project"}
      </button>
    </form>
  );
}
