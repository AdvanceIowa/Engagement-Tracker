"use client";

import { useEffect, useState } from "react";
import type { CategoryRecord } from "@/interfaces/category";
import { deactivateCategory, filterCategories, recoverCategory } from "@/lib/api/category";
import { SearchInput } from "@/components/shared/SearchInput";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { Pagination } from "@/components/shared/Pagination";
import { RowActions } from "@/components/shared/RowActions";

const PAGE_SIZE = 15;
const SEARCH_DEBOUNCE_MS = 300;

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

export function CategoriesTable({ categories }: { categories: CategoryRecord[] }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [page, setPage] = useState(1);
  const [fetchedResults, setFetchedResults] = useState<CategoryRecord[] | null>(null);

  const isFiltering = search.trim() !== "" || status !== "ALL";

  useEffect(() => {
    if (!isFiltering) return;

    let active = true;
    const handle = setTimeout(() => {
      filterCategories({
        search: search.trim() || undefined,
        isActive: status === "ALL" ? undefined : status === "ACTIVE",
      }).then((data) => {
        if (active) setFetchedResults(data);
      });
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      active = false;
      clearTimeout(handle);
    };
  }, [isFiltering, search, status]);

  const results = isFiltering ? (fetchedResults ?? categories) : categories;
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
          placeholder="Search categories…"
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
        <table className="w-full min-w-[560px] border-collapse text-left">
          <thead>
            <tr className="border-b border-milestone-line">
              {["Name", "Key", "Status", ""].map((heading) => (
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
              paged.map((category) => (
                <tr
                  key={category.id}
                  className={[
                    "border-b border-milestone-line last:border-0 hover:bg-milestone-surface",
                    category.isActive ? "" : "opacity-60",
                  ].join(" ")}
                >
                  <td className="px-4 py-3.5 text-[14px] font-medium text-milestone-ink">
                    {category.name}
                  </td>
                  <td className="[font-family:var(--font-plex-mono)] px-4 py-3.5 text-[12px] text-milestone-ink-muted">
                    {category.key}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge isActive={category.isActive} />
                  </td>
                  <td className="px-4 py-3.5">
                    <RowActions
                      param={category}
                      editLink={`/categories/${category.id}/edit`}
                      deactivate={deactivateCategory}
                      restore={recoverCategory}
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-[13.5px] text-milestone-ink-muted">
                  No categories match your search.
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
