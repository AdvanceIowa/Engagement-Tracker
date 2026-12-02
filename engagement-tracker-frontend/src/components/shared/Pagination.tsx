"use client";

import { ArrowLeftIcon, ArrowRightIcon } from "@/components/shell/icons";

export function Pagination({
  page,
  pageCount,
  totalItems,
  pageSize,
  onPageChange,
}: {
  page: number;
  pageCount: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}) {
  if (totalItems === 0) return null;

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalItems);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-milestone-line px-4 py-3">
      <p className="text-[13px] text-milestone-ink-muted">
        Showing <span className="font-medium text-milestone-ink">{start}–{end}</span> of{" "}
        <span className="font-medium text-milestone-ink">{totalItems}</span>
      </p>
      {pageCount > 1 ? (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            aria-label="Previous page"
            className="flex h-8 w-8 items-center justify-center rounded-sm border border-milestone-line text-milestone-ink transition-colors hover:border-milestone-gold disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-milestone-line"
          >
            <ArrowLeftIcon className="h-4 w-4" />
          </button>
          <span className="[font-family:var(--font-plex-mono)] text-[12px] tracking-[0.08em] text-milestone-ink-muted">
            Page {page} of {pageCount}
          </span>
          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= pageCount}
            aria-label="Next page"
            className="flex h-8 w-8 items-center justify-center rounded-sm border border-milestone-line text-milestone-ink transition-colors hover:border-milestone-gold disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-milestone-line"
          >
            <ArrowRightIcon className="h-4 w-4" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
