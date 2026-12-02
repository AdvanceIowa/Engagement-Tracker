import type { Metadata } from "next";
import Link from "next/link";
import { CounselingForm } from "@/components/counseling/CounselingForm";
import { ArrowLeftIcon } from "@/components/shell/icons";

export const metadata: Metadata = {
  title: "Add counseling · Milestone",
  description: "Add a counseling topic.",
};

export default function AddCounselingPage() {
  return (
    <div className="max-w-xl">
      <Link
        href="/counseling"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-milestone-ink-muted hover:text-milestone-purple"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        All counseling
      </Link>

      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-milestone-ink">
        Add a counseling topic
      </h1>
      <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
        Counseling topics classify the engagements recorded against them.
      </p>

      <div className="mt-8">
        <CounselingForm />
      </div>
    </div>
  );
}
