"use client";

import { useEffect, useState } from "react";
import type { OrganizationRecord, OrganizationType } from "@/interfaces/organization";
import { deactivateOrganization, filterOrganizations, restoreOrganization } from "@/lib/api/organization";
import { SearchInput } from "@/components/shared/SearchInput";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { Pagination } from "@/components/shared/Pagination";
import { RowActions } from "../shared/RowActions";

const PAGE_SIZE = 15;
const SEARCH_DEBOUNCE_MS = 300;

type StatusFilter = "ALL" | "ACTIVE" | "DEACTIVATED";

const TYPE_LABELS: Record<OrganizationType, string> = {
  ESOP: "ESOP",
  FAMILY_OWNED: "Family-owned",
  PRIVATELY_OWNED: "Privately owned",
  OTHER: "Other",
};

function StatusBadge({ deletedAt }: { deletedAt: string | null }) {
  const deactivated = Boolean(deletedAt);
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] text-milestone-ink-muted">
      <span
        className={`h-1.5 w-1.5 rounded-full ${deactivated ? "bg-milestone-ink-muted/40" : "bg-milestone-success"}`}
      />
      {deactivated ? "Deactivated" : "Active"}
    </span>
  );
}

export function OrganizationsTable({ organizations }: { organizations: OrganizationRecord[] }) {
  const [search, setSearch] = useState("");
  const [type, setType] = useState<"ALL" | OrganizationType>("ALL");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [page, setPage] = useState(1);
  const [fetchedResults, setFetchedResults] = useState<OrganizationRecord[] | null>(null);

  const isFiltering = search.trim() !== "" || type !== "ALL" || status !== "ALL";

  useEffect(() => {
    if (!isFiltering) return;

    let active = true;
    const handle = setTimeout(() => {
      filterOrganizations({
        search: search.trim() || undefined,
        type: type === "ALL" ? undefined : type,
        isActive: status === "ALL" ? undefined : status === "ACTIVE",
      }).then((data) => {
        if (active) setFetchedResults(data);
      });
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      active = false;
      clearTimeout(handle);
    };
  }, [isFiltering, search, type, status]);

  const results = isFiltering ? (fetchedResults ?? organizations) : organizations;
  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const paged = results.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SearchInput
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search organizations…"
        />
        <FilterSelect
          label="Filter by type"
          value={type}
          onChange={(value) => {
            setType(value as "ALL" | OrganizationType);
            setPage(1);
          }}
          options={[
            { value: "ALL", label: "All types" },
            { value: "ESOP", label: "ESOP" },
            { value: "FAMILY_OWNED", label: "Family-owned" },
            { value: "PRIVATELY_OWNED", label: "Privately owned" },
            { value: "OTHER", label: "Other" },
          ]}
        />
        <FilterSelect
          label="Filter by status"
          value={status}
          onChange={(value) => {
            setStatus(value as StatusFilter);
            setPage(1);
          }}
          options={[
            { value: "ALL", label: "All statuses" },
            { value: "ACTIVE", label: "Active" },
            { value: "DEACTIVATED", label: "Deactivated" },
          ]}
        />
      </div>

      <div className="overflow-x-auto rounded-sm border border-milestone-line bg-white">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr className="border-b border-milestone-line">
              {["Name", "Type", "Location", "Phone", "Status", ""].map((heading) => (
                <th
                  key={heading || "actions"}
                  scope="col"
                  className="[font-family:var(--font-plex-mono)] px-4 py-3 text-[10.5px] font-medium uppercase tracking-[0.14em] text-milestone-ink-muted"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.length > 0 ? (
              paged.map((organization) => {
                const location = [organization.city, organization.state]
                  .filter(Boolean)
                  .join(", ");

                return (
                  <tr
                    key={organization.id}
                    className={[
                      "border-b border-milestone-line last:border-0 hover:bg-milestone-surface",
                      organization.deletedAt ? "opacity-60" : "",
                    ].join(" ")}
                  >
                    <td className="px-4 py-3.5 text-[14px] font-medium text-milestone-ink">
                      {organization.name}
                    </td>
                    <td className="px-4 py-3.5 text-[13.5px] text-milestone-ink-muted">
                      {organization.type ? TYPE_LABELS[organization.type] : "—"}
                    </td>
                    <td className="px-4 py-3.5 text-[13.5px] text-milestone-ink-muted">
                      {location || "—"}
                    </td>
                    <td className="px-4 py-3.5 text-[13.5px] text-milestone-ink-muted">
                      {organization.phone || "—"}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge deletedAt={organization.deletedAt} />
                    </td>
                    <td className="px-4 py-3.5">
                      <RowActions param={organization} editLink={`/organizations/${organization.id}/edit`} restore={restoreOrganization} deactivate={deactivateOrganization} />
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[13.5px] text-milestone-ink-muted">
                  No organizations match your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <Pagination
          page={safePage}
          pageCount={pageCount}
          totalItems={results.length}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
