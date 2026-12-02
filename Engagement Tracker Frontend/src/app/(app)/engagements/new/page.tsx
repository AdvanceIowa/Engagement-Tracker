import type { Metadata } from "next";
import Link from "next/link";
import { EngagementForm } from "@/components/engagements/EngagementForm";
import { ArrowLeftIcon } from "@/components/shell/icons";
import { getAllCategories } from "@/lib/api/category";
import { getAllContacts } from "@/lib/api/contact";
import { getAllFaculty } from "@/lib/api/faculty";
import { getAllOrganizations } from "@/lib/api/organization";
import { getAllPrograms } from "@/lib/api/program";

export const metadata: Metadata = {
  title: "Record engagement · Milestone",
  description: "Record a new Advance Iowa engagement.",
};

export default async function AddEngagementPage() {
  const [programs, categories, faculty, organizations, contacts] = await Promise.all([
    getAllPrograms(),
    getAllCategories(),
    getAllFaculty(),
    getAllOrganizations(),
    getAllContacts(),
  ]);
  const hasActiveProgram = programs.some((program) => program.isActive);

  return (
    <div className="max-w-xl">
      <Link
        href="/engagements"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-milestone-ink-muted hover:text-milestone-purple"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        All engagements
      </Link>

      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-milestone-ink">
        Record an engagement
      </h1>
      <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
        Every engagement rolls up under a program track.
      </p>

      <div className="mt-8">
        {hasActiveProgram ? (
          <EngagementForm
            programs={programs}
            categories={categories}
            faculty={faculty}
            organizations={organizations}
            contacts={contacts}
          />
        ) : (
          <p className="rounded-sm border border-milestone-line bg-white px-4 py-4 text-[14px] text-milestone-ink-muted">
            No programs yet.{" "}
            <Link
              href="/programs/new"
              className="font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold"
            >
              Add one first
            </Link>
            , then come back to record this engagement.
          </p>
        )}
      </div>
    </div>
  );
}
