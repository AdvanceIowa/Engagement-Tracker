import type { Metadata } from "next";
import Link from "next/link";
import { OrganizationForm } from "@/components/organizations/OrganizationForm";
import { ArrowLeftIcon } from "@/components/shell/icons";

export const metadata: Metadata = {
  title: "Add organization · Milestone",
  description: "Add an organization Advance Iowa engages with.",
};

export default function AddOrganizationPage() {
  return (
    <div className="max-w-xl">
      <Link
        href="/organizations"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-milestone-ink-muted hover:text-milestone-purple"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        All organizations
      </Link>

      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-milestone-ink">
        Add an organization
      </h1>
      <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
        Only the name is required — fill in what you know now and add the
        rest later.
      </p>

      <div className="mt-8">
        <OrganizationForm />
      </div>
    </div>
  );
}
