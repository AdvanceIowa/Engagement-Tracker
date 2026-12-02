"use client";

import { useState, type FormEvent } from "react";
import axios from "axios";
import { changePassword } from "@/lib/api/auth";
import { Field } from "@/components/auth/Field";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { EyeIcon, EyeOffIcon } from "@/components/auth/icons";

type Errors = { currentPassword?: string; newPassword?: string; confirm?: string };

export function ChangePasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | undefined>();
  const [status, setStatus] = useState<"idle" | "loading" | "saved">("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: Errors = {};
    if (!current) nextErrors.currentPassword = "Enter your current password.";
    if (next.length < 8) nextErrors.newPassword = "Password must be at least 8 characters.";
    if (confirm !== next) nextErrors.confirm = "Passwords don't match.";
    setErrors(nextErrors);
    setFormError(undefined);
    if (Object.keys(nextErrors).length > 0) return;

    setStatus("loading");
    try {
      await changePassword({ currentPassword: current, newPassword: next, newPasswordConfirmation: confirm });
      setCurrent("");
      setNext("");
      setConfirm("");
      setStatus("saved");
    } catch (error) {
      setFormError(
        axios.isAxiosError<{ message?: string }>(error)
          ? (error.response?.data?.message ?? "Something went wrong. Please try again.")
          : "Something went wrong. Please try again.",
      );
      setStatus("idle");
    }
  }

  const type = show ? "text" : "password";

  return (
    <form className="flex flex-col gap-5" noValidate onSubmit={handleSubmit}>
      <Field
        id="currentPassword" name="currentPassword" label="Current password" required type={type}
        autoComplete="current-password" value={current}
        onChange={(e) => { setStatus("idle"); setCurrent(e.target.value); }}
        error={errors.currentPassword}
        rightAdornment={
          <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide passwords" : "Show passwords"} aria-pressed={show} className="mb-2 shrink-0 text-milestone-ink-muted transition-colors hover:text-milestone-purple">
            {show ? <EyeOffIcon className="h-[18px] w-[18px]" /> : <EyeIcon className="h-[18px] w-[18px]" />}
          </button>
        }
      />
      <Field id="newPassword" name="newPassword" label="New password" required type={type} autoComplete="new-password" value={next} onChange={(e) => { setStatus("idle"); setNext(e.target.value); }} error={errors.newPassword} />
      <Field id="confirmNewPassword" name="confirmNewPassword" label="Confirm new password" required type={type} autoComplete="new-password" value={confirm} onChange={(e) => { setStatus("idle"); setConfirm(e.target.value); }} error={errors.confirm} />

      {formError ? (
        <p role="alert" className="rounded-sm border border-milestone-danger/30 bg-milestone-danger/5 px-3.5 py-2.5 text-[13px] text-milestone-danger">
          {formError}
        </p>
      ) : null}
      {status === "saved" ? (
        <p role="status" className="text-[13px] font-medium text-milestone-purple">Password updated.</p>
      ) : null}

      <SubmitButton loading={status === "loading"} className="mt-1">
        {status === "loading" ? "Updating…" : "Change password"}
      </SubmitButton>
    </form>
  );
}
