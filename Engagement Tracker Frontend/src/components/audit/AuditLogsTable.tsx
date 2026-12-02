"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { AuditLogRecord } from "@/interfaces/audit";
import { filterAuditLogs } from "@/lib/api/audit";
import { formatTimestamp, humanizeAction } from "./format";
import { SearchInput } from "@/components/shared/SearchInput";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { Pagination } from "@/components/shared/Pagination";

const PAGE_SIZE = 15;
const SEARCH_DEBOUNCE_MS = 300;

export function AuditLogsTable({
  logs,
  actorNames,
}: {
  logs: AuditLogRecord[];
  actorNames: Record<string, string>;
}) {
  const [search, setSearch] = useState("");
  const [actor, setActor] = useState("ALL");
  const [page, setPage] = useState(1);
  const [fetchedResults, setFetchedResults] = useState<AuditLogRecord[] | null>(null);

  const isBackendFilterable = actor !== "ALL" && actor !== "SYSTEM";

  useEffect(() => {
    if (!isBackendFilterable) return;

    let active = true;
    const handle = setTimeout(() => {
      filterAuditLogs({ actorId: actor }).then((data) => {
        if (active) setFetchedResults(data);
      });
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      active = false;
      clearTimeout(handle);
    };
  }, [isBackendFilterable, actor]);

  const base = isBackendFilterable ? (fetchedResults ?? logs) : logs;

  const actorOptions = useMemo(() => {
    const seen = new Map<string, string>();
    for (const log of logs) {
      const key = log.actorId ?? "SYSTEM";
      const label = log.actorId ? (actorNames[log.actorId] ?? "Unknown user") : "System";
      if (!seen.has(key)) seen.set(key, label);
    }
    return [
      { value: "ALL", label: "All actors" },
      ...Array.from(seen, ([value, label]) => ({ value, label })).sort((a, b) =>
        a.label.localeCompare(b.label),
      ),
    ];
  }, [logs, actorNames]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return base.filter((log) => {
      const actorKey = log.actorId ?? "SYSTEM";
      if (actor !== "ALL" && actorKey !== actor) return false;
      if (!query) return true;
      const actorLabel = log.actorId ? (actorNames[log.actorId] ?? "Unknown user") : "System";
      const haystack = [humanizeAction(log.action), actorLabel, log.ipAddress]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [base, search, actor, actorNames]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SearchInput
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search audit log…"
        />
        <FilterSelect
          label="Filter by actor"
          value={actor}
          onChange={(value) => {
            setActor(value);
            setPage(1);
          }}
          options={actorOptions}
        />
      </div>

      <div className="overflow-x-auto rounded-sm border border-milestone-line bg-white">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <thead>
            <tr className="border-b border-milestone-line">
              {["Time", "Action", "Actor", "IP address", ""].map((heading) => (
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
              paged.map((log) => (
                <tr
                  key={log._id}
                  className="border-b border-milestone-line last:border-0 hover:bg-milestone-surface"
                >
                  <td className="whitespace-nowrap px-4 py-3.5 text-[13.5px] text-milestone-ink-muted">
                    {formatTimestamp(log.createdAt)}
                  </td>
                  <td className="px-4 py-3.5 text-[14px] font-medium text-milestone-ink">
                    {humanizeAction(log.action)}
                  </td>
                  <td className="px-4 py-3.5 text-[13.5px] text-milestone-ink-muted">
                    {log.actorId ? (actorNames[log.actorId] ?? "Unknown user") : "System"}
                  </td>
                  <td className="px-4 py-3.5 text-[13.5px] text-milestone-ink-muted">
                    {log.ipAddress || "—"}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <Link
                      href={`/audit-log/${log._id}`}
                      className="text-[13px] font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-[13.5px] text-milestone-ink-muted">
                  No entries match your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <Pagination
          page={safePage}
          pageCount={pageCount}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
