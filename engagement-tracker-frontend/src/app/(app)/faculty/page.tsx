import type { Metadata } from "next";
import Link from "next/link";
import { getAllFaculty } from "@/lib/api/faculty";
import { FacultyTable } from "@/components/faculty/FacultyTable";
import { GraduationCapIcon, PlusIcon } from "@/components/shell/icons";

export const metadata: Metadata = {
  title: "Faculty · Milestone",
  description: "The faculty available to staff speaking engagements.",
};

export default async function FacultyPage() {
  const faculty = await getAllFaculty();

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-milestone-ink">
            Faculty
          </h1>
          <p className="mt-2 max-w-lg text-[14.5px] leading-relaxed text-milestone-ink-muted">
            The faculty who can be assigned to speaking engagements.
          </p>
        </div>
        <Link
          href="/faculty/new"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-sm bg-milestone-gold px-4 text-[13.5px] font-semibold text-milestone-purple-deep transition-colors hover:bg-milestone-gold-soft"
        >
          <PlusIcon className="h-4 w-4" />
          Add faculty
        </Link>
      </div>

      <div className="mt-8 max-w-3xl">
        {faculty.length > 0 ? (
          <FacultyTable faculty={faculty} />
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-sm border border-dashed border-milestone-line px-6 py-16 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-milestone-purple/10 text-milestone-purple">
              <GraduationCapIcon className="h-5 w-5" />
            </span>
            <p className="text-[14.5px] font-medium text-milestone-ink">
              No faculty yet
            </p>
            <p className="max-w-sm text-[13.5px] text-milestone-ink-muted">
              Add a faculty member before assigning them to speaking
              engagements.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
