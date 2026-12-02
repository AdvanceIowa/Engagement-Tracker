import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset password · Milestone",
  description: "Choose a new password for your Milestone account.",
};

export default function ResetPasswordPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-milestone-ink">
        Choose a new password
      </h1>
      <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
        Enter a new password for your Milestone account.
      </p>

      <div className="mt-8">
        <ResetPasswordForm />
      </div>
    </div>
  );
}
