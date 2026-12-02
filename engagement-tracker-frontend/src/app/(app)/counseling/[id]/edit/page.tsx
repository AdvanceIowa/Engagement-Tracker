import type { Metadata } from "next";
import Link from "next/link";
import { getCounseling } from "@/lib/api/counseling";
import { CounselingForm } from "@/components/counseling/CounselingForm";
import { ArrowLeftIcon } from "@/components/shell/icons";

export const metadata: Metadata = {
  title: "Edit counseling · Milestone",
  description: "Update a counseling topic.",
};

export default async function EditCounselingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const counseling = await getCounseling(id);

  return (
    <div className="max-w-xl">
      <Link
        href="/counseling"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-milestone-ink-muted hover:text-milestone-purple"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        All counseling
      </Link>

      {counseling ? (
        <>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-milestone-ink">
            Edit {counseling.name}
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
            Changes take effect immediately.
          </p>

          <div className="mt-8">
            <CounselingForm counseling={counseling} />
          </div>
        </>
      ) : (
        <>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-milestone-ink">
            Counseling not found
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
            This counseling topic may have been removed. Head back to the
            list to try again.
          </p>
        </>
      )}
    </div>
  );
}
