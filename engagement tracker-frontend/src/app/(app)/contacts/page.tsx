import type { Metadata } from "next";
import Link from "next/link";
import { getAllContacts } from "@/lib/api/contact";
import { ContactsTable } from "@/components/contacts/ContactsTable";
import { ContactIcon, PlusIcon } from "@/components/shell/icons";

export const metadata: Metadata = {
  title: "Contacts · Milestone",
  description: "People at organizations Advance Iowa engages with.",
};

export default async function ContactsPage() {
  const contacts = await getAllContacts();

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-milestone-ink">
            Contacts
          </h1>
          <p className="mt-2 max-w-lg text-[14.5px] leading-relaxed text-milestone-ink-muted">
            People at the organizations Advance Iowa engages with.
          </p>
        </div>
        <Link
          href="/contacts/new"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-sm bg-milestone-gold px-4 text-[13.5px] font-semibold text-milestone-purple-deep transition-colors hover:bg-milestone-gold-soft"
        >
          <PlusIcon className="h-4 w-4" />
          Add contact
        </Link>
      </div>

      <div className="mt-8">
        {contacts.length > 0 ? (
          <ContactsTable contacts={contacts} />
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-sm border border-dashed border-milestone-line px-6 py-16 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-milestone-purple/10 text-milestone-purple">
              <ContactIcon className="h-5 w-5" />
            </span>
            <p className="text-[14.5px] font-medium text-milestone-ink">
              No contacts yet
            </p>
            <p className="max-w-sm text-[13.5px] text-milestone-ink-muted">
              Add a contact at an organization to start recording engagements
              with them.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
