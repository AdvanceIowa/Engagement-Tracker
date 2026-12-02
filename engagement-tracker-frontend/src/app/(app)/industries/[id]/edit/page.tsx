import type { Metadata } from "next";
import Link from "next/link";
import { getIndustry } from "@/lib/api/industry";
import { IndustryForm } from "@/components/industries/IndustryForm";
import { ArrowLeftIcon } from "@/components/shell/icons";

export const metadata: Metadata = {
  title: "Edit industry · Milestone",
  description: "Update an industry classification.",
};

export default async function EditIndustryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const industry = await getIndustry(id);

  return (
    <div className="max-w-xl">
      <Link
        href="/industries"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-milestone-ink-muted hover:text-milestone-purple"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        All industries
      </Link>

      {industry ? (
        <>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-milestone-ink">
            Edit {industry.name}
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
            Changes take effect immediately.
          </p>

          <div className="mt-8">
            <IndustryForm industry={industry} />
          </div>
        </>
      ) : (
        <>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-milestone-ink">
            Industry not found
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
            This industry may have been removed. Head back to the list to try
            again.
          </p>
        </>
      )}
    </div>
  );
}
