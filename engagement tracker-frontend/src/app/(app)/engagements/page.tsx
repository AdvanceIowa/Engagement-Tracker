import type { Metadata } from "next";
import Link from "next/link";
import { EngagementsDesignPanel } from "@/components/engagements/EngagementsDesignPanel";
import { PlusIcon } from "@/components/shell/icons";
import { getAllCategories } from "@/lib/api/category";
import { getAllEngagements } from "@/lib/api/engagement";

export const metadata: Metadata = {
  title: "Engagements · Milestone",
  description: "Advance Iowa's recorded engagement activity.",
};

export default async function EngagementsPage() {
  const [engagements, categories] = await Promise.all([
    getAllEngagements(),
    getAllCategories(),
  ]);

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-milestone-ink">
            Engagements
          </h1>
          <p className="mt-2 max-w-lg text-[14.5px] leading-relaxed text-milestone-ink-muted">
            Speaking, organizational, and business assistance engagements
            recorded for the fiscal-year report.
          </p>
        </div>
        <Link
          href="/engagements/new"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-sm bg-milestone-gold px-4 text-[13.5px] font-semibold text-milestone-purple-deep transition-colors hover:bg-milestone-gold-soft"
        >
          <PlusIcon className="h-4 w-4" />
          Record engagement
        </Link>
      </div>

      <EngagementsDesignPanel engagements={engagements} categories={categories} />
    </div>
  );
}
