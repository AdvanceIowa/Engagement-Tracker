import type { Metadata } from "next";
import Link from "next/link";
import { FacultyForm } from "@/components/faculty/FacultyForm";
import { ArrowLeftIcon } from "@/components/shell/icons";

export const metadata: Metadata = {
  title: "Add faculty · Milestone",
  description: "Add a faculty member.",
};

export default function AddFacultyPage() {
  return (
    <div className="max-w-xl">
      <Link
        href="/faculty"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-milestone-ink-muted hover:text-milestone-purple"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        All faculty
      </Link>

      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-milestone-ink">
        Add a faculty member
      </h1>
      <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
        Faculty can be assigned to speaking engagements.
      </p>

      <div className="mt-8">
        <FacultyForm />
      </div>
    </div>
  );
}
