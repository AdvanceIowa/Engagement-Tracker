"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Modal } from "@/components/shared/Modal";
import { EngagementPersonModal, type PersonRef } from "@/components/engagements/EngagementPersonModal";
import { getContact } from "@/lib/api/contact";
import type { ContactRecord } from "@/interfaces/contact";
import type { FacultyRecord } from "@/interfaces/faculty";

type ContactSummary = { id: string; firstName: string; lastName: string };

function PeopleSection({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children: ReactNode;
}) {
  return (
    <section>
      <h3 className="[font-family:var(--font-plex-mono)] mb-2.5 text-[10.5px] font-medium uppercase tracking-[0.12em] text-milestone-ink-muted">
        {title} ({count})
      </h3>
      {children}
    </section>
  );
}

function TableHead({ columns }: { columns: string[] }) {
  return (
    <thead>
      <tr className="border-b border-milestone-line">
        {columns.map((column) => (
          <th
            key={column}
            scope="col"
            className="[font-family:var(--font-plex-mono)] px-3 py-2.5 text-[10.5px] font-medium uppercase tracking-[0.14em] text-milestone-ink-muted"
          >
            {column}
          </th>
        ))}
      </tr>
    </thead>
  );
}

export function EngagementPeopleModal({
  contacts,
  faculty,
  onClose,
}: {
  contacts: ContactSummary[];
  faculty: FacultyRecord[];
  onClose: () => void;
}) {
  const [contactDetails, setContactDetails] = useState<Record<string, ContactRecord | null> | null>(
    contacts.length === 0 ? {} : null,
  );
  const [selected, setSelected] = useState<PersonRef | null>(null);
  const loadingContacts = contactDetails === null;

  useEffect(() => {
    if (contacts.length === 0) return;
    let cancelled = false;
    Promise.allSettled(contacts.map((contact) => getContact(contact.id))).then((results) => {
      if (cancelled) return;
      const map: Record<string, ContactRecord | null> = {};
      results.forEach((result, index) => {
        map[contacts[index].id] = result.status === "fulfilled" ? result.value : null;
      });
      setContactDetails(map);
    });
    return () => {
      cancelled = true;
    };
  }, [contacts]);

  return (
    <Modal onClose={onClose} title="Contacts & faculty" size="lg">
      <div className="space-y-6">
        <PeopleSection title="Contacts" count={contacts.length}>
          {contacts.length === 0 ? (
            <p className="text-[13.5px] text-milestone-ink-muted">No contacts recorded.</p>
          ) : loadingContacts ? (
            <p className="text-[13.5px] text-milestone-ink-muted">Loading contact details…</p>
          ) : (
            <div className="overflow-x-auto rounded-sm border border-milestone-line">
              <table className="w-full min-w-[560px] border-collapse text-left">
                <TableHead columns={["Name", "Title", "Organization", "Email", "Phone"]} />
                <tbody>
                  {contacts.map((contact) => {
                    const detail = contactDetails?.[contact.id];
                    return (
                      <tr
                        key={contact.id}
                        onClick={() =>
                          setSelected({
                            type: "contact",
                            id: contact.id,
                            firstName: contact.firstName,
                            lastName: contact.lastName,
                            record: detail ?? undefined,
                          })
                        }
                        className="cursor-pointer border-b border-milestone-line last:border-0 hover:bg-milestone-surface"
                      >
                        <td className="px-3 py-2.5 text-[13.5px] font-medium text-milestone-ink">
                          {contact.firstName} {contact.lastName}
                        </td>
                        <td className="px-3 py-2.5 text-[13.5px] text-milestone-ink-muted">
                          {detail?.title || "—"}
                        </td>
                        <td className="px-3 py-2.5 text-[13.5px] text-milestone-ink-muted">
                          {detail?.organization?.name || "—"}
                        </td>
                        <td className="px-3 py-2.5 text-[13.5px] text-milestone-ink-muted">
                          {detail?.email || "—"}
                        </td>
                        <td className="px-3 py-2.5 text-[13.5px] text-milestone-ink-muted">
                          {detail?.phone || "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </PeopleSection>

        <PeopleSection title="Faculty" count={faculty.length}>
          {faculty.length === 0 ? (
            <p className="text-[13.5px] text-milestone-ink-muted">No faculty recorded.</p>
          ) : (
            <div className="overflow-x-auto rounded-sm border border-milestone-line">
              <table className="w-full min-w-[480px] border-collapse text-left">
                <TableHead columns={["Name", "Area", "Email", "Phone"]} />
                <tbody>
                  {faculty.map((member) => (
                    <tr
                      key={member.id}
                      onClick={() => setSelected({ type: "faculty", record: member })}
                      className="cursor-pointer border-b border-milestone-line last:border-0 hover:bg-milestone-surface"
                    >
                      <td className="px-3 py-2.5 text-[13.5px] font-medium text-milestone-ink">{member.name}</td>
                      <td className="px-3 py-2.5 text-[13.5px] text-milestone-ink-muted">{member.area || "—"}</td>
                      <td className="px-3 py-2.5 text-[13.5px] text-milestone-ink-muted">{member.email || "—"}</td>
                      <td className="px-3 py-2.5 text-[13.5px] text-milestone-ink-muted">{member.phone || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </PeopleSection>
      </div>

      {selected ? <EngagementPersonModal person={selected} onClose={() => setSelected(null)} /> : null}
    </Modal>
  );
}
