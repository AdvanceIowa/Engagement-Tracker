import type { Metadata } from "next";
import Link from "next/link";
import { getContact } from "@/lib/api/contact";
import { getAllOrganizations } from "@/lib/api/organization";
import { ContactForm } from "@/components/contacts/ContactForm";
import { ArrowLeftIcon } from "@/components/shell/icons";

export const metadata: Metadata = {
  title: "Edit contact · Milestone",
  description: "Update a contact at an organization Advance Iowa engages with.",
};

export default async function EditContactPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [contact, organizations] = await Promise.all([
    getContact(id),
    getAllOrganizations(),
  ]);

  return (
    <div className="max-w-xl">
      <Link
        href="/contacts"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-milestone-ink-muted hover:text-milestone-purple"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        All contacts
      </Link>

      {contact ? (
        <>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-milestone-ink">
            Edit {contact.firstName} {contact.lastName}
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
            Changes take effect immediately.
          </p>

          <div className="mt-8">
            <ContactForm contact={contact} organizations={organizations} />
          </div>
        </>
      ) : (
        <>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-milestone-ink">
            Contact not found
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
            This contact may have been removed. Head back to the list to try
            again.
          </p>
        </>
      )}
    </div>
  );
}
