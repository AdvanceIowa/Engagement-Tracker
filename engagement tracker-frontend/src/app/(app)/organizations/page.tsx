import type { Metadata } from "next";
import Link from "next/link";
import { getAllOrganizations } from "@/lib/api/organization";
import { OrganizationsTable } from "@/components/organizations/OrganizationsTable";
import { BuildingIcon, PlusIcon } from "@/components/shell/icons";

export const metadata: Metadata = {
  title: "Organizations · Milestone",
  description: "Organizations Advance Iowa engages with.",
};

export default async function OrganizationsPage() {
  const organizations = await getAllOrganizations();

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-milestone-ink">
            Organizations
          </h1>
          <p className="mt-2 max-w-lg text-[14.5px] leading-relaxed text-milestone-ink-muted">
            Businesses and organizations Advance Iowa engages with throughout
            the fiscal year.
          </p>
        </div>
        <Link
          href="/organizations/new"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-sm bg-milestone-gold px-4 text-[13.5px] font-semibold text-milestone-purple-deep transition-colors hover:bg-milestone-gold-soft"
        >
          <PlusIcon className="h-4 w-4" />
          Add organization
        </Link>
      </div>

      <div className="mt-8">
        {organizations.length > 0 ? (
          <OrganizationsTable organizations={organizations} />
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-sm border border-dashed border-milestone-line px-6 py-16 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-milestone-purple/10 text-milestone-purple">
              <BuildingIcon className="h-5 w-5" />
            </span>
            <p className="text-[14.5px] font-medium text-milestone-ink">
              No organizations yet
            </p>
            <p className="max-w-sm text-[13.5px] text-milestone-ink-muted">
              Add the first organization to start recording engagements
              against it.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
