"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import axios from "axios";
import { addUser } from "@/lib/api/user";
import { EMAIL_PATTERN } from "@/lib/validation";
import type { UserRole } from "@/interfaces/user";
import { Field } from "@/components/auth/Field";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { CheckCircleIcon } from "@/components/auth/icons";

type Errors = {
  firstName?: string;
  lastName?: string;
  email?: string;
};

const ROLE_COPY: Record<UserRole, string> = {
  STAFF: "Can record and manage engagements.",
  ADMIN: "Can also manage users and access all records.",
};

const initialForm = { firstName: "", lastName: "", email: "" };

export function AddUserForm() {
  const [form, setForm] = useState(initialForm);
  const [role, setRole] = useState<UserRole>("STAFF");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | undefined>();
  const [status, setStatus] = useState<"idle" | "loading" | "sent">("idle");

  function updateField(field: keyof typeof form) {
    return (event: ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [field]: event.target.value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: Errors = {};
    if (!form.firstName.trim()) nextErrors.firstName = "First name is required.";
    if (!form.lastName.trim()) nextErrors.lastName = "Last name is required.";
    if (!EMAIL_PATTERN.test(form.email)) {
      nextErrors.email = "Enter a valid email address.";
    }

    setErrors(nextErrors);
    setFormError(undefined);
    if (Object.keys(nextErrors).length > 0) return;

    setStatus("loading");
    try {
      await addUser({ ...form, role });
      setStatus("sent");
    } catch (error) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setFormError(
          error.response?.data?.message ?? "Something went wrong. Please try again.",
        );
      } else {
        setFormError("Something went wrong. Please try again.");
      }
      setStatus("idle");
    }
  }

  if (status === "sent") {
    return (
      <div className="flex flex-col items-start gap-5">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-milestone-purple/10 text-milestone-purple">
          <CheckCircleIcon className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-[17px] font-semibold text-milestone-ink">
            Invitation sent
          </h2>
          <p className="mt-1.5 text-[14.5px] leading-relaxed text-milestone-ink-muted">
            <span className="font-medium text-milestone-ink">
              {form.firstName} {form.lastName}
            </span>{" "}
            will receive an email at{" "}
            <span className="font-medium text-milestone-ink">{form.email}</span>{" "}
            with a link to set their password and sign in.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <button
            type="button"
            onClick={() => {
              setForm(initialForm);
              setRole("STAFF");
              setStatus("idle");
            }}
            className="text-[13px] font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold"
          >
            Add another user
          </button>
          <Link
            href="/users"
            className="text-[13px] font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold"
          >
            View all users
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form className="flex flex-col gap-5" noValidate onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field
          id="firstName"
          name="firstName"
          label="First name"
          required
          autoComplete="given-name"
          placeholder="Jordan"
          value={form.firstName}
          onChange={updateField("firstName")}
          error={errors.firstName}
        />
        <Field
          id="lastName"
          name="lastName"
          label="Last name"
          required
          autoComplete="family-name"
          placeholder="Ellis"
          value={form.lastName}
          onChange={updateField("lastName")}
          error={errors.lastName}
        />
      </div>

      <Field
        id="email"
        name="email"
        label="Work email"
        required
        type="email"
        autoComplete="email"
        placeholder="jordan@advanceiowa.org"
        value={form.email}
        onChange={updateField("email")}
        error={errors.email}
      />

      <div>
        <span className="[font-family:var(--font-plex-mono)] block text-[10.5px] font-medium uppercase tracking-[0.14em] text-milestone-ink-muted">
          Role
        </span>
        <div
          role="radiogroup"
          aria-label="Role"
          className="mt-2 inline-flex overflow-hidden rounded-sm border border-milestone-line"
        >
          {(["STAFF", "ADMIN"] as const).map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={role === value}
              onClick={() => setRole(value)}
              className={[
                "px-4 py-2 text-[13.5px] font-medium transition-colors",
                role === value
                  ? "bg-milestone-purple text-white"
                  : "bg-white text-milestone-ink-muted hover:bg-milestone-surface",
              ].join(" ")}
            >
              {value === "STAFF" ? "Staff" : "Admin"}
            </button>
          ))}
        </div>
        <p className="mt-1.5 text-[12.5px] text-milestone-ink-muted">
          {ROLE_COPY[role]}
        </p>
      </div>

      {formError ? (
        <p
          role="alert"
          className="rounded-sm border border-milestone-danger/30 bg-milestone-danger/5 px-3.5 py-2.5 text-[13px] text-milestone-danger"
        >
          {formError}
        </p>
      ) : null}

      <SubmitButton loading={status === "loading"} className="mt-1">
        {status === "loading" ? "Sending invitation…" : "Send invitation"}
      </SubmitButton>
    </form>
  );
}
