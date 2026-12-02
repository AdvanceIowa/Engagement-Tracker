import type { Metadata } from "next";
import Link from "next/link";
import { getAllCounselings } from "@/lib/api/counseling";
import { CounselingsTable } from "@/components/counseling/CounselingsTable";
import { LifeBuoyIcon, PlusIcon } from "@/components/shell/icons";

export const metadata: Metadata = {
  title: "Counseling · Milestone",
  description: "The counseling topics engagements are classified under.",
};

export default async function CounselingPage() {
  const counselings = await getAllCounselings();

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-milestone-ink">
            Counseling
          </h1>
          <p className="mt-2 max-w-lg text-[14.5px] leading-relaxed text-milestone-ink-muted">
            The counseling topics engagements can be classified under, such as
            Financial Counseling or Business Planning.
          </p>
        </div>
        <Link
          href="/counseling/new"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-sm bg-milestone-gold px-4 text-[13.5px] font-semibold text-milestone-purple-deep transition-colors hover:bg-milestone-gold-soft"
        >
          <PlusIcon className="h-4 w-4" />
          Add counseling
        </Link>
      </div>

      <div className="mt-8 max-w-2xl">
        {counselings.length > 0 ? (
          <CounselingsTable counselings={counselings} />
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-sm border border-dashed border-milestone-line px-6 py-16 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-milestone-purple/10 text-milestone-purple">
              <LifeBuoyIcon className="h-5 w-5" />
            </span>
            <p className="text-[14.5px] font-medium text-milestone-ink">
              No counseling records yet
            </p>
            <p className="max-w-sm text-[13.5px] text-milestone-ink-muted">
              Add a counseling topic before classifying engagements under it.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
