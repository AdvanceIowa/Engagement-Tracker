"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { updateMyProfile } from "@/lib/api/user";
import type { UserRecord } from "@/interfaces/user";
import { Field } from "@/components/auth/Field";
import { SubmitButton } from "@/components/auth/SubmitButton";

type Errors = { firstName?: string; lastName?: string };

export function ProfileForm({ user }: { user: UserRecord }) {
  const router = useRouter();
  const [form, setForm] = useState({ firstName: user.firstName, lastName: user.lastName });
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | undefined>();
  const [status, setStatus] = useState<"idle" | "loading" | "saved">("idle");

  const unchanged = form.firstName.trim() === user.firstName && form.lastName.trim() === user.lastName;

  function updateField(field: keyof typeof form) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      setStatus("idle");
      setForm((prev) => ({ ...prev, [field]: event.target.value }));
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: Errors = {};
    if (!form.firstName.trim()) nextErrors.firstName = "First name is required.";
    if (!form.lastName.trim()) nextErrors.lastName = "Last name is required.";
    setErrors(nextErrors);
    setFormError(undefined);
    if (Object.keys(nextErrors).length > 0) return;

    setStatus("loading");
    try {
      await updateMyProfile({ firstName: form.firstName.trim(), lastName: form.lastName.trim() });
      setStatus("saved");
      router.refresh();
    } catch (error) {
      setFormError(
        axios.isAxiosError<{ message?: string }>(error)
          ? (error.response?.data?.message ?? "Something went wrong. Please try again.")
          : "Something went wrong. Please try again.",
      );
      setStatus("idle");
    }
  }

  return (
    <form className="flex flex-col gap-5" noValidate onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field id="firstName" name="firstName" label="First name" required autoComplete="given-name" value={form.firstName} onChange={updateField("firstName")} error={errors.firstName} />
        <Field id="lastName" name="lastName" label="Last name" required autoComplete="family-name" value={form.lastName} onChange={updateField("lastName")} error={errors.lastName} />
      </div>

      <div>
        <Field id="email" name="email" label="Work email" value={user.email} disabled readOnly />
        <p className="mt-1.5 text-[12.5px] text-milestone-ink-muted">
          Your email and role are managed by an administrator.
        </p>
      </div>

      {formError ? (
        <p role="alert" className="rounded-sm border border-milestone-danger/30 bg-milestone-danger/5 px-3.5 py-2.5 text-[13px] text-milestone-danger">
          {formError}
        </p>
      ) : null}
      {status === "saved" ? (
        <p role="status" className="text-[13px] font-medium text-milestone-purple">Profile updated.</p>
      ) : null}

      <SubmitButton loading={status === "loading"} disabled={unchanged} className="mt-1">
        {status === "loading" ? "Saving…" : "Save changes"}
      </SubmitButton>
    </form>
  );
}
