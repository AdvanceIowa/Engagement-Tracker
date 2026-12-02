import type { Metadata } from "next";
import { SetPasswordForm } from "@/components/auth/SetPasswordForm";

export const metadata: Metadata = {
  title: "Set your password · Milestone",
  description: "Create a password to activate your Milestone account.",
};

export default async function SetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-milestone-ink">
        Set your password
      </h1>
      <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
        An administrator created your Milestone account — choose a password
        to activate it.
      </p>

      <div className="mt-8">
        <SetPasswordForm token={token} />
      </div>
    </div>
  );
}
