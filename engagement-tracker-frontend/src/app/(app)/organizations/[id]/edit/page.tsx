import type { Metadata } from "next";
import Link from "next/link";
import { getOrganization } from "@/lib/api/organization";
import { OrganizationForm } from "@/components/organizations/OrganizationForm";
import { ArrowLeftIcon } from "@/components/shell/icons";

export const metadata: Metadata = {
  title: "Edit organization · Milestone",
  description: "Update an organization Advance Iowa engages with.",
};

export default async function EditOrganizationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const organization = await getOrganization(id);

  return (
    <div className="max-w-xl">
      <Link
        href="/organizations"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-milestone-ink-muted hover:text-milestone-purple"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        All organizations
      </Link>

      {organization ? (
        <>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-milestone-ink">
            Edit {organization.name}
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
            Changes take effect immediately.
          </p>

          <div className="mt-8">
            <OrganizationForm organization={organization} />
          </div>
        </>
      ) : (
        <>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-milestone-ink">
            Organization not found
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
            This organization may have been removed. Head back to the list to
            try again.
          </p>
        </>
      )}
    </div>
  );
}
