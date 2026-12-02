import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot password · Milestone",
  description:
    "Reset your Milestone password to get back to tracking Advance Iowa engagements.",
};

export default function ForgotPasswordPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-milestone-ink">
        Reset your password
      </h1>
      <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
        Enter your work email and we&rsquo;ll send you a link to reset your password.
      </p>

      <div className="mt-8">
        <ForgotPasswordForm />
      </div>

      <p className="mt-8 text-[13.5px] text-milestone-ink-muted">
        Remembered your password?{" "}
        <Link
          href="/login"
          className="font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold"
        >
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
