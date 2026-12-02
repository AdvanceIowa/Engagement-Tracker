import type { Metadata } from "next";
import Link from "next/link";
import { getFacultyMember } from "@/lib/api/faculty";
import { FacultyForm } from "@/components/faculty/FacultyForm";
import { ArrowLeftIcon } from "@/components/shell/icons";

export const metadata: Metadata = {
  title: "Edit faculty · Milestone",
  description: "Update a faculty member.",
};

export default async function EditFacultyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const faculty = await getFacultyMember(id);

  return (
    <div className="max-w-xl">
      <Link
        href="/faculty"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-milestone-ink-muted hover:text-milestone-purple"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        All faculty
      </Link>

      {faculty ? (
        <>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-milestone-ink">
            Edit {faculty.name}
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
            Changes take effect immediately.
          </p>

          <div className="mt-8">
            <FacultyForm faculty={faculty} />
          </div>
        </>
      ) : (
        <>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-milestone-ink">
            Faculty member not found
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
            This faculty member may have been removed. Head back to the list
            to try again.
          </p>
        </>
      )}
    </div>
  );
}
