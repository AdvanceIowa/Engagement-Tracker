"use client";

import { useEffect, useState } from "react";
import type { UserRecord } from "@/interfaces/user";
import { deactivateUser, filterUsers, recoverUser } from "@/lib/api/user";
import { SearchInput } from "@/components/shared/SearchInput";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { Pagination } from "@/components/shared/Pagination";
import { RowActions } from "@/components/shared/RowActions";

const PAGE_SIZE = 15;
const SEARCH_DEBOUNCE_MS = 300;

type StatusFilter = "ALL" | "ACTIVE" | "DEACTIVATED";
type RoleFilter = "ALL" | UserRecord["role"];

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function RoleBadge({ role }: { role: UserRecord["role"] }) {
  const isAdmin = role === "ADMIN";
  return (
    <span
      className={[
        "[font-family:var(--font-plex-mono)] inline-flex items-center rounded-sm px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em]",
        isAdmin
          ? "bg-milestone-gold/20 text-milestone-purple-deep"
          : "bg-milestone-purple/8 text-milestone-purple",
      ].join(" ")}
    >
      {isAdmin ? "Admin" : "Staff"}
    </span>
  );
}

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

export function UsersTable({
  users,
  currentUserId,
}: {
  users: UserRecord[];
  currentUserId: string;
}) {
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<RoleFilter>("ALL");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [page, setPage] = useState(1);
  const [fetchedResults, setFetchedResults] = useState<UserRecord[] | null>(null);

  const isFiltering = search.trim() !== "" || role !== "ALL" || status !== "ALL";

  useEffect(() => {
    if (!isFiltering) return;

    let active = true;
    const handle = setTimeout(() => {
      filterUsers({
        search: search.trim() || undefined,
        role: role === "ALL" ? undefined : role,
        isActive: status === "ALL" ? undefined : status === "ACTIVE",
      }).then((data) => {
        if (active) setFetchedResults(data);
      });
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      active = false;
      clearTimeout(handle);
    };
  }, [isFiltering, search, role, status]);

  const results = isFiltering ? (fetchedResults ?? users) : users;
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
          placeholder="Search users…"
        />
        <FilterSelect
          label="Filter by role"
          value={role}
          onChange={(value) => {
            setRole(value as RoleFilter);
            setPage(1);
          }}
          options={[
            { value: "ALL", label: "All roles" },
            { value: "ADMIN", label: "Admin" },
            { value: "STAFF", label: "Staff" },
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
              {["Name", "Email", "Role", "Status", "Added", ""].map((heading) => (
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
              paged.map((user) => (
                <tr
                  key={user.id}
                  className={[
                    "border-b border-milestone-line last:border-0 hover:bg-milestone-surface",
                    user.deletedAt ? "opacity-60" : "",
                  ].join(" ")}
                >
                  <td className="px-4 py-3.5 text-[14px] font-medium text-milestone-ink">
                    {user.firstName} {user.lastName}
                    {user.id === currentUserId ? (
                      <span className="ml-1.5 text-[12px] font-normal text-milestone-ink-muted">
                        (you)
                      </span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3.5 text-[13.5px] text-milestone-ink-muted">
                    {user.email}
                  </td>
                  <td className="px-4 py-3.5">
                    <RoleBadge role={user.role} />
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge deletedAt={user.deletedAt} />
                  </td>
                  <td className="px-4 py-3.5 text-[13.5px] text-milestone-ink-muted">
                    {formatDate(user.createdAt)}
                  </td>
                  <td className="px-4 py-3.5">
                    <RowActions
                      param={user}
                      editLink={`/users/${user.id}/edit`}
                      deactivate={deactivateUser}
                      restore={recoverUser}
                      disableDeactivate={user.id === currentUserId}
                      disableDeactivateMessage="You can't deactivate your own account"
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[13.5px] text-milestone-ink-muted">
                  No users match your search.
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
