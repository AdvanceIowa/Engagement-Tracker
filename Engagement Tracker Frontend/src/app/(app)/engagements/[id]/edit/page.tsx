import type { Metadata } from "next";
import Link from "next/link";
import { EngagementForm } from "@/components/engagements/EngagementForm";
import { ArrowLeftIcon } from "@/components/shell/icons";
import { getEngagement } from "@/lib/api/engagement";
import type { AttachmentRecord } from "@/interfaces/attachment";
import type { EngagementRecord } from "@/interfaces/engagement";
import { getAllCategories } from "@/lib/api/category";
import { getAllContacts } from "@/lib/api/contact";
import { getAllFaculty } from "@/lib/api/faculty";
import { getAllOrganizations } from "@/lib/api/organization";
import { getAllPrograms } from "@/lib/api/program";

export const metadata: Metadata = {
  title: "Edit engagement · Milestone",
  description: "Update a recorded Advance Iowa engagement.",
};

export default async function EditEngagementPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [engagement, programs, categories, faculty, organizations, contacts]: [
    EngagementRecord | null,
    Awaited<ReturnType<typeof getAllPrograms>>,
    Awaited<ReturnType<typeof getAllCategories>>,
    Awaited<ReturnType<typeof getAllFaculty>>,
    Awaited<ReturnType<typeof getAllOrganizations>>,
    Awaited<ReturnType<typeof getAllContacts>>,
  ] = await Promise.all([
    getEngagement(id),
    getAllPrograms(),
    getAllCategories(),
    getAllFaculty(),
    getAllOrganizations(),
    getAllContacts(),
  ]);
  const attachments: AttachmentRecord[] = engagement?.attachment ?? [];

  return (
    <div className="max-w-xl">
      <Link
        href="/engagements"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-milestone-ink-muted hover:text-milestone-purple"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        All engagements
      </Link>

      {engagement ? (
        <>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-milestone-ink">
            Edit engagement
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
            Changes take effect immediately.
          </p>

          <div className="mt-8">
            <EngagementForm
              engagement={engagement}
              programs={programs}
              categories={categories}
              faculty={faculty}
              organizations={organizations}
              contacts={contacts}
              attachments={attachments}
            />
          </div>
        </>
      ) : (
        <>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-milestone-ink">
            Engagement not found
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
            This engagement may have been removed. Head back to the list to
            try again.
          </p>
        </>
      )}
    </div>
  );
}
