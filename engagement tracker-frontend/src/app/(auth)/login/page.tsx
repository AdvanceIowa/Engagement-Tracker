import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign in · Milestone",
  description: "Sign in to Milestone, Advance Iowa's engagement tracker.",
};

export default function LoginPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-milestone-ink">
        Sign in to Milestone
      </h1>
      <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
        Advance Iowa staff — record and track engagement activity for your
        fiscal-year report.
      </p>

      <div className="mt-8">
        <LoginForm />
      </div>

      <p className="mt-8 text-[13.5px] text-milestone-ink-muted">
        Need access? Contact your Advance Iowa administrator.
      </p>
    </div>
  );
}
