"use client";

import { useEffect, useState } from "react";
import type { CategoryRecord } from "@/interfaces/category";
import type { EngagementRecord, EngagementStatus } from "@/interfaces/engagement";
import { filterEngagements } from "@/lib/api/engagement";
import { EngagementRowActions } from "./EngagementRowActions";
import { SearchInput } from "@/components/shared/SearchInput";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { Pagination } from "@/components/shared/Pagination";

const PAGE_SIZE = 15;
const SEARCH_DEBOUNCE_MS = 300;

const STATUS_STYLES: Record<EngagementStatus, string> = {
  PLANNED: "bg-milestone-gold/20 text-milestone-purple-deep",
  COMPLETED: "bg-milestone-success/15 text-milestone-success",
  CANCELLED: "bg-milestone-ink-muted/15 text-milestone-ink-muted",
};

const STATUS_LABELS: Record<EngagementStatus, string> = {
  PLANNED: "Planned",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function detailSummary(engagement: EngagementRecord): string {
  const key = engagement.category?.key;
  if (key === "SPEAKING") {
    return engagement.speaking?.presentationName ?? "—";
  }
  if (key === "BUSINESS_ASSISTANCE") {
    if (!engagement.business) return "—";
    return `${engagement.business.fullTimeEmployeeCount} FT · ${engagement.business.partTimeEmployeeCount} PT`;
  }
  return engagement.contacts.length > 0
    ? engagement.contacts.map((contact) => `${contact.firstName} ${contact.lastName}`).join(", ")
    : "—";
}

function ActiveBadge({ deletedAt }: { deletedAt: string | null }) {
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

export function EngagementsTable({
  engagements,
  categories,
}: {
  engagements: EngagementRecord[];
  categories: CategoryRecord[];
}) {
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState<string>("ALL");
  const [status, setStatus] = useState<"ALL" | EngagementStatus>("ALL");
  const [page, setPage] = useState(1);
  const [fetchedResults, setFetchedResults] = useState<EngagementRecord[] | null>(null);

  const isFiltering = search.trim() !== "" || categoryId !== "ALL" || status !== "ALL";

  useEffect(() => {
    if (!isFiltering) return;

    let active = true;
    const handle = setTimeout(() => {
      filterEngagements({
        search: search.trim() || undefined,
        categoryId: categoryId === "ALL" ? undefined : categoryId,
        status: status === "ALL" ? undefined : status,
      }).then((data) => {
        if (active) setFetchedResults(data);
      });
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      active = false;
      clearTimeout(handle);
    };
  }, [isFiltering, search, categoryId, status]);

  const results = isFiltering ? (fetchedResults ?? engagements) : engagements;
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
          placeholder="Search engagements…"
        />
        <FilterSelect
          label="Filter by category"
          value={categoryId}
          onChange={(value) => {
            setCategoryId(value);
            setPage(1);
          }}
          options={[
            { value: "ALL", label: "All categories" },
            ...categories.map((category) => ({ value: category.id, label: category.name })),
          ]}
        />
        <FilterSelect
          label="Filter by status"
          value={status}
          onChange={(value) => {
            setStatus(value as "ALL" | EngagementStatus);
            setPage(1);
          }}
          options={[
            { value: "ALL", label: "All statuses" },
            { value: "PLANNED", label: "Planned" },
            { value: "COMPLETED", label: "Completed" },
            { value: "CANCELLED", label: "Cancelled" },
          ]}
        />
      </div>

      <div className="overflow-x-auto rounded-sm border border-milestone-line bg-white">
        <table className="w-full min-w-[980px] border-collapse text-left">
          <thead>
            <tr className="border-b border-milestone-line">
              {["Date", "Category", "Details", "Programs", "Organization", "Status", "Active", ""].map(
                (heading) => (
                  <th
                    key={heading || "actions"}
                    scope="col"
                    className="[font-family:var(--font-plex-mono)] px-4 py-3 text-[10.5px] font-medium uppercase tracking-[0.14em] text-milestone-ink-muted"
                  >
                    {heading}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {paged.length > 0 ? (
              paged.map((engagement) => (
                <tr
                  key={engagement.id}
                  className={[
                    "border-b border-milestone-line last:border-0 hover:bg-milestone-surface",
                    engagement.deletedAt ? "opacity-60" : "",
                  ].join(" ")}
                >
                  <td className="whitespace-nowrap px-4 py-3.5 text-[14px] font-medium text-milestone-ink">
                    {formatDate(engagement.date)}
                  </td>
                  <td className="px-4 py-3.5 text-[13.5px] text-milestone-ink-muted">
                    {engagement.category?.name ?? "—"}
                  </td>
                  <td className="px-4 py-3.5 text-[13.5px] text-milestone-ink">
                    {detailSummary(engagement)}
                  </td>
                  <td className="px-4 py-3.5 text-[13.5px] text-milestone-ink-muted">
                    {engagement.programs.length > 0
                      ? engagement.programs.map((program) => program.name).join(", ")
                      : "—"}
                  </td>
                  <td className="px-4 py-3.5 text-[13.5px] text-milestone-ink-muted">
                    {engagement.organization?.name || "—"}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`[font-family:var(--font-plex-mono)] inline-flex items-center rounded-sm px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] ${STATUS_STYLES[engagement.status]}`}
                    >
                      {STATUS_LABELS[engagement.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <ActiveBadge deletedAt={engagement.deletedAt} />
                  </td>
                  <td className="px-4 py-3.5">
                    <EngagementRowActions engagement={engagement} />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-[13.5px] text-milestone-ink-muted">
                  No engagements match your search.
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