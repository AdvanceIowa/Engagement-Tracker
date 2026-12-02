import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAllUsers, getMe } from "@/lib/api/user";
import { EditUserForm } from "@/components/users/EditUserForm";
import { ArrowLeftIcon } from "@/components/shell/icons";

export const metadata: Metadata = {
  title: "Edit user · Milestone",
  description: "Update an Advance Iowa staff account in Milestone.",
};

export default async function EditUserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const currentUser = await getMe();
  if (currentUser?.role !== "ADMIN") {
    redirect("/");
  }

  const { id } = await params;
  const users = await getAllUsers();
  const user = users.find((candidate) => candidate.id === id);

  return (
    <div className="max-w-xl">
      <Link
        href="/users"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-milestone-ink-muted hover:text-milestone-purple"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        All users
      </Link>

      {user ? (
        <>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-milestone-ink">
            Edit {user.firstName} {user.lastName}
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
            Changes take effect immediately — {user.firstName} won&apos;t be
            notified.
          </p>

          <div className="mt-8">
            <EditUserForm user={user} />
          </div>
        </>
      ) : (
        <>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-milestone-ink">
            User not found
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
            This account may have been removed. Head back to the user list to
            try again.
          </p>
        </>
      )}
    </div>
  );
}
