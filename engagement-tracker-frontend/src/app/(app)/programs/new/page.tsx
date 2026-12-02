import type { Metadata } from "next";
import Link from "next/link";
import { ProgramForm } from "@/components/programs/ProgramForm";
import { ArrowLeftIcon } from "@/components/shell/icons";

export const metadata: Metadata = {
  title: "Add program · Milestone",
  description: "Add a fiscal-year program track.",
};

export default function AddProgramPage() {
  return (
    <div className="max-w-xl">
      <Link
        href="/programs"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-milestone-ink-muted hover:text-milestone-purple"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        All programs
      </Link>

      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-milestone-ink">
        Add a program
      </h1>
      <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
        Programs are the fiscal-year tracks engagements roll up under.
      </p>

      <div className="mt-8">
        <ProgramForm />
      </div>
    </div>
  );
}
