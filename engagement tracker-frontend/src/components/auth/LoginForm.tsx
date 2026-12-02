"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import axios from "axios";
import { logIn } from "@/lib/api/auth";
import { Field } from "./Field";
import { Checkbox } from "./Checkbox";
import { SubmitButton } from "./SubmitButton";
import { EyeIcon, EyeOffIcon } from "./icons";
import { EMAIL_PATTERN } from "@/lib/validation";

type Errors = {
  email?: string;
  password?: string;
};

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | undefined>();
  const [status, setStatus] = useState<"idle" | "loading">("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: Errors = {};
    if (!EMAIL_PATTERN.test(email)) {
      nextErrors.email = "Enter a valid work email address.";
    }
    if (password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    }

    setErrors(nextErrors);
    setFormError(undefined);
    if (Object.keys(nextErrors).length > 0) return;

    setStatus("loading");
    try {
      await logIn({ email, password });
      window.location.replace("/");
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

  return (
    <form className="flex flex-col gap-5" noValidate onSubmit={handleSubmit}>
      <Field
        id="email"
        name="email"
        label="Work email"
        required
        type="email"
        autoComplete="email"
        placeholder="you@advanceiowa.org"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={errors.email}
      />

      <Field
        id="password"
        name="password"
        label="Password"
        required
        type={showPassword ? "text" : "password"}
        autoComplete="current-password"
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

      <div className="flex items-center justify-between pt-1">
        <Checkbox id="remember" name="remember" label="Remember this device" />
        <Link
          href="/forgot-password"
          className="text-[13px] font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold"
        >
          Forgot password?
        </Link>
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
        {status === "loading" ? "Signing in…" : "Sign in"}
      </SubmitButton>
    </form>
  );
}
