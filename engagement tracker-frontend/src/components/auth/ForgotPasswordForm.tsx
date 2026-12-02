"use client";

import { use, useState, type FormEvent } from "react";
import axios from "axios";
import { sendForgotPasswordEmail } from "@/lib/api/auth";
import { Field } from "./Field";
import { SubmitButton } from "./SubmitButton";
import { MailIcon } from "./icons";
import { EMAIL_PATTERN } from "@/lib/validation";

export function ForgotPasswordForm() {

  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [status, setStatus] = useState<"idle" | "loading" | "sent">("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!EMAIL_PATTERN.test(email)) {
      setError("Enter a valid work email address.");
      return;
    }

    setError(undefined);
    setStatus("loading");

    try {
      await sendForgotPasswordEmail({ email });
      setStatus("sent");
    } catch (err) {
      if (axios.isAxiosError<{ message?: string }>(err)) {
        setError(err.response?.data?.message ?? "Something went wrong. Please try again.");
      } else {
        setError("Something went wrong. Please try again.");
      }
      setStatus("idle");
    }
  }

  if (status === "sent") {
    return (
      <div className="flex flex-col items-start gap-5">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-milestone-purple/10 text-milestone-purple">
          <MailIcon className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-[17px] font-semibold text-milestone-ink">Check your email</h2>
          <p className="mt-1.5 text-[14.5px] leading-relaxed text-milestone-ink-muted">
            We sent a password reset link to{" "}
            <span className="font-medium text-milestone-ink">{email}</span>. Follow the
            link in that email to choose a new password.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="text-[13px] font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold"
        >
          Use a different email
        </button>
      </div>
    );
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
        error={error}
      />

      <SubmitButton loading={status === "loading"} className="mt-1">
        {status === "loading" ? "Sending…" : "Send reset link"}
      </SubmitButton>
    </form>
  );
}
