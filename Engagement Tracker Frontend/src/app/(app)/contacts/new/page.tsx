import type { Metadata } from "next";
import Link from "next/link";
import { getAllOrganizations } from "@/lib/api/organization";
import { ContactForm } from "@/components/contacts/ContactForm";
import { ArrowLeftIcon } from "@/components/shell/icons";

export const metadata: Metadata = {
  title: "Add contact · Milestone",
  description: "Add a contact at an organization Advance Iowa engages with.",
};

export default async function AddContactPage() {
  const organizations = await getAllOrganizations();
  const hasActiveOrganization = organizations.some((org) => !org.deletedAt);

  return (
    <div className="max-w-xl">
      <Link
        href="/contacts"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-milestone-ink-muted hover:text-milestone-purple"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        All contacts
      </Link>

      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-milestone-ink">
        Add a contact
      </h1>
      <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
        Every contact belongs to an organization.
      </p>

      <div className="mt-8">
        {hasActiveOrganization ? (
          <ContactForm organizations={organizations} />
        ) : (
          <p className="rounded-sm border border-milestone-line bg-white px-4 py-4 text-[14px] text-milestone-ink-muted">
            No organizations yet.{" "}
            <Link
              href="/organizations/new"
              className="font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold"
            >
              Add one first
            </Link>
            , then come back to add this contact.
          </p>
        )}
      </div>
    </div>
  );
}
