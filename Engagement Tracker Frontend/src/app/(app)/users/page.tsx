import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAllUsers, getMe } from "@/lib/api/user";
import { UsersTable } from "@/components/users/UsersTable";
import { PlusIcon, UsersIcon } from "@/components/shell/icons";

export const metadata: Metadata = {
  title: "Users · Milestone",
  description: "Manage Milestone staff access for Advance Iowa.",
};

export default async function UsersPage() {
  const user = await getMe();
  if (user?.role !== "ADMIN") {
    redirect("/");
  }

  const users = await getAllUsers();

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-milestone-ink">
            Users
          </h1>
          <p className="mt-2 max-w-lg text-[14.5px] leading-relaxed text-milestone-ink-muted">
            Staff and administrators with access to Milestone. New accounts
            receive an email invitation to set their password.
          </p>
        </div>
        <Link
          href="/users/new"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-sm bg-milestone-gold px-4 text-[13.5px] font-semibold text-milestone-purple-deep transition-colors hover:bg-milestone-gold-soft"
        >
          <PlusIcon className="h-4 w-4" />
          Add user
        </Link>
      </div>

      <div className="mt-8">
        {users.length > 0 ? (
          <UsersTable users={users} currentUserId={user.id} />
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-sm border border-dashed border-milestone-line px-6 py-16 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-milestone-purple/10 text-milestone-purple">
              <UsersIcon className="h-5 w-5" />
            </span>
            <p className="text-[14.5px] font-medium text-milestone-ink">
              No users yet
            </p>
            <p className="max-w-sm text-[13.5px] text-milestone-ink-muted">
              Add the first Advance Iowa staff account to get started.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
