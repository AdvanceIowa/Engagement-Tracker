"use client";

import { useMemo, useState } from "react";
import type { CounselingRecord } from "@/interfaces/counseling";
import { deactivateCounseling, recoverCounseling } from "@/lib/api/counseling";
import { SearchInput } from "@/components/shared/SearchInput";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { Pagination } from "@/components/shared/Pagination";
import { RowActions } from "@/components/shared/RowActions";

const PAGE_SIZE = 15;

type StatusFilter = "ALL" | "ACTIVE" | "DEACTIVATED";

function StatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] text-milestone-ink-muted">
      <span
        className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-milestone-success" : "bg-milestone-ink-muted/40"}`}
      />
      {isActive ? "Active" : "Deactivated"}
    </span>
  );
}

export function CounselingsTable({ counselings }: { counselings: CounselingRecord[] }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [page, setPage] = useState(1);

  const results = useMemo(() => {
    const term = search.trim().toLowerCase();
    return counselings.filter((counseling) => {
      if (term && !counseling.name.toLowerCase().includes(term)) return false;
      if (status === "ACTIVE" && !counseling.isActive) return false;
      if (status === "DEACTIVATED" && counseling.isActive) return false;
      return true;
    });
  }, [counselings, search, status]);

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
          placeholder="Search counseling…"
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
        <table className="w-full min-w-[420px] border-collapse text-left">
          <thead>
            <tr className="border-b border-milestone-line">
              {["Name", "Status", ""].map((heading) => (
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
              paged.map((counseling) => (
                <tr
                  key={counseling.id}
                  className={[
                    "border-b border-milestone-line last:border-0 hover:bg-milestone-surface",
                    counseling.isActive ? "" : "opacity-60",
                  ].join(" ")}
                >
                  <td className="px-4 py-3.5 text-[14px] font-medium text-milestone-ink">
                    {counseling.name}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge isActive={counseling.isActive} />
                  </td>
                  <td className="px-4 py-3.5">
                    <RowActions
                      param={counseling}
                      editLink={`/counseling/${counseling.id}/edit`}
                      deactivate={deactivateCounseling}
                      restore={recoverCounseling}
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={3} className="px-4 py-10 text-center text-[13.5px] text-milestone-ink-muted">
                  No counseling records match your search.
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
