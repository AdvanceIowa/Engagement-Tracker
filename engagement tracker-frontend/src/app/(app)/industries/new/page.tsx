import type { Metadata } from "next";
import Link from "next/link";
import { IndustryForm } from "@/components/industries/IndustryForm";
import { ArrowLeftIcon } from "@/components/shell/icons";

export const metadata: Metadata = {
  title: "Add industry · Milestone",
  description: "Add an industry classification.",
};

export default function AddIndustryPage() {
  return (
    <div className="max-w-xl">
      <Link
        href="/industries"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-milestone-ink-muted hover:text-milestone-purple"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        All industries
      </Link>

      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-milestone-ink">
        Add an industry
      </h1>
      <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
        Industries classify the organizations engagements are recorded
        against.
      </p>

      <div className="mt-8">
        <IndustryForm />
      </div>
    </div>
  );
}
