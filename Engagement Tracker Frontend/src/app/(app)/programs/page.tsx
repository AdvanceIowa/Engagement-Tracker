import type { Metadata } from "next";
import Link from "next/link";
import { getAllPrograms } from "@/lib/api/program";
import { ProgramsTable } from "@/components/programs/ProgramsTable";
import { FlagIcon, PlusIcon } from "@/components/shell/icons";

export const metadata: Metadata = {
  title: "Programs · Milestone",
  description: "Fiscal-year program tracks engagements are recorded against.",
};

export default async function ProgramsPage() {
  const programs = await getAllPrograms();

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-milestone-ink">
            Programs
          </h1>
          <p className="mt-2 max-w-lg text-[14.5px] leading-relaxed text-milestone-ink-muted">
            The fiscal-year program tracks engagements are recorded against,
            such as Business Succession or Strategic Growth.
          </p>
        </div>
        <Link
          href="/programs/new"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-sm bg-milestone-gold px-4 text-[13.5px] font-semibold text-milestone-purple-deep transition-colors hover:bg-milestone-gold-soft"
        >
          <PlusIcon className="h-4 w-4" />
          Add program
        </Link>
      </div>

      <div className="mt-8 max-w-2xl">
        {programs.length > 0 ? (
          <ProgramsTable programs={programs} />
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-sm border border-dashed border-milestone-line px-6 py-16 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-milestone-purple/10 text-milestone-purple">
              <FlagIcon className="h-5 w-5" />
            </span>
            <p className="text-[14.5px] font-medium text-milestone-ink">
              No programs yet
            </p>
            <p className="max-w-sm text-[13.5px] text-milestone-ink-muted">
              Add a program track before recording engagements against it.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
