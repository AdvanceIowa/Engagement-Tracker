import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getMe } from "@/lib/api/user";
import { AddUserForm } from "@/components/users/AddUserForm";
import { ArrowLeftIcon } from "@/components/shell/icons";

export const metadata: Metadata = {
  title: "Add user · Milestone",
  description: "Invite a new Advance Iowa staff account to Milestone.",
};

export default async function AddUserPage() {
  const user = await getMe();
  if (user?.role !== "ADMIN") {
    redirect("/");
  }

  return (
    <div className="max-w-xl">
      <Link
        href="/users"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-milestone-ink-muted hover:text-milestone-purple"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        All users
      </Link>

      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-milestone-ink">
        Add a user
      </h1>
      <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
        They&apos;ll receive an email invitation to set their own password —
        no password is created here.
      </p>

      <div className="mt-8">
        <AddUserForm />
      </div>
    </div>
  );
}
