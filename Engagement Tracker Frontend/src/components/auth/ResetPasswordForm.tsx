"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import axios from "axios";
import { resetPassword } from "@/lib/api/auth";
import { Field } from "./Field";
import { SubmitButton } from "./SubmitButton";
import { CheckCircleIcon, EyeIcon, EyeOffIcon } from "./icons";

type Errors = {
  password?: string;
  confirmPassword?: string;
};

export function ResetPasswordForm() {
  const params = useParams<{ token: string }>();
  const token = params.token;

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | undefined>();
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: Errors = {};
    if (password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    }
    if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Passwords don't match.";
    }

    setErrors(nextErrors);
    setFormError(undefined);
    if (Object.keys(nextErrors).length > 0) return;

    setStatus("loading");
    try {
      await resetPassword(token, {
        newPassword: password,
        newPasswordConfirmation: confirmPassword,
      });
      setStatus("success");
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

  if (status === "success") {
    return (
      <div className="flex flex-col items-start gap-5">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-milestone-purple/10 text-milestone-purple">
          <CheckCircleIcon className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-[17px] font-semibold text-milestone-ink">Password updated</h2>
          <p className="mt-1.5 text-[14.5px] leading-relaxed text-milestone-ink-muted">
            Your password has been reset. Sign in with your new password to continue
            tracking engagements.
          </p>
        </div>

        <Link
          href="/login"
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-sm bg-milestone-gold text-[14px] font-semibold text-milestone-purple-deep transition-colors hover:bg-milestone-gold-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milestone-purple"
        >
          Continue to sign in
        </Link>
      </div>
    );
  }

  return (
    <form className="flex flex-col gap-5" noValidate onSubmit={handleSubmit}>
      <Field
        id="password"
        name="password"
        label="New password"
        required
        type={showPassword ? "text" : "password"}
        autoComplete="new-password"
        placeholder="••••••••"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={errors.password}
        rightAdornment={
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="mb-2 shrink-0 text-milestone-ink-muted transition-colors hover:text-milestone-purple"
          >
            {showPassword ? (
              <EyeOffIcon className="h-[18px] w-[18px]" />
            ) : (
              <EyeIcon className="h-[18px] w-[18px]" />
            )}
          </button>
        }
      />

      <Field
        id="confirmPassword"
        name="confirmPassword"
        label="Confirm password"
        required
        type={showPassword ? "text" : "password"}
        autoComplete="new-password"
        placeholder="••••••••"
        value={confirmPassword}
        onChange={(event) => setConfirmPassword(event.target.value)}
        error={errors.confirmPassword}
      />

      {formError ? (
        <p
          role="alert"
          className="rounded-sm border border-milestone-danger/30 bg-milestone-danger/5 px-3.5 py-2.5 text-[13px] text-milestone-danger"
        >
          {formError}
        </p>
      ) : null}

      <SubmitButton loading={status === "loading"} className="mt-1">
        {status === "loading" ? "Updating…" : "Reset password"}
      </SubmitButton>
    </form>
  );
}
