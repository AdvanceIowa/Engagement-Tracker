"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Modal } from "@/components/shared/Modal";
import { getContact } from "@/lib/api/contact";
import type { ContactRecord } from "@/interfaces/contact";
import type { FacultyRecord } from "@/interfaces/faculty";

export type PersonRef =
  | { type: "faculty"; record: FacultyRecord }
  | { type: "contact"; id: string; firstName: string; lastName: string; record?: ContactRecord };

const HONORIFICS = new Set(["dr", "dr.", "mr", "mr.", "mrs", "mrs.", "ms", "ms.", "prof", "prof."]);

function getInitials(fullName: string) {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter((part) => !HONORIFICS.has(part.toLowerCase()));
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase() || "?";
}

function DetailField({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="[font-family:var(--font-plex-mono)] text-[10.5px] font-medium uppercase tracking-[0.12em] text-milestone-ink-muted">
        {label}
      </dt>
      <dd className="mt-1 min-w-0 truncate text-[14px] text-milestone-ink">{value}</dd>
    </div>
  );
}

function ContactLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className="font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold"
    >
      {children}
    </a>
  );
}

export function EngagementPersonModal({ person, onClose }: { person: PersonRef; onClose: () => void }) {
  const [fetched, setFetched] = useState<{ id: string; record: ContactRecord | null } | null>(null);

  useEffect(() => {
    if (person.type !== "contact" || person.record) return;
    let cancelled = false;
    getContact(person.id)
      .then((result) => {
        if (!cancelled) setFetched({ id: person.id, record: result });
      })
      .catch(() => {
        if (!cancelled) setFetched({ id: person.id, record: null });
      });
    return () => {
      cancelled = true;
    };
  }, [person]);

  const name = person.type === "faculty" ? person.record.name : `${person.firstName} ${person.lastName}`;
  const contact = person.type === "contact" ? (person.record ?? (fetched?.id === person.id ? fetched.record : undefined)) : undefined;
  const loading = person.type === "contact" && !person.record && fetched?.id !== person.id;

  const subtitle =
    person.type === "faculty"
      ? person.record.area
      : contact
        ? [contact.title, contact.organization?.name].filter(Boolean).join(" · ")
        : "";

  const email = person.type === "faculty" ? person.record.email : contact?.email;
  const phone = person.type === "faculty" ? person.record.phone : contact?.phone;
  const showFields = person.type === "faculty" || (!loading && contact);

  return (
    <Modal onClose={onClose} title={person.type === "faculty" ? "Faculty details" : "Contact details"} size="md">
      <div className="space-y-5">
        <div className="flex items-center gap-3 border-b border-milestone-line pb-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-milestone-purple/10 text-[14px] font-semibold text-milestone-purple">
            {getInitials(name)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-[15px] font-semibold text-milestone-ink">{name}</p>
            {subtitle ? <p className="truncate text-[13px] text-milestone-ink-muted">{subtitle}</p> : null}
          </div>
        </div>

        {loading ? (
          <p className="text-[13.5px] text-milestone-ink-muted">Loading contact details…</p>
        ) : showFields ? (
          <dl className="grid grid-cols-2 gap-4">
            <DetailField label="Email" value={email ? <ContactLink href={`mailto:${email}`}>{email}</ContactLink> : "—"} />
            <DetailField label="Phone" value={phone ? <ContactLink href={`tel:${phone}`}>{phone}</ContactLink> : "—"} />
          </dl>
        ) : (
          <p className="text-[13.5px] text-milestone-ink-muted">Contact details are unavailable.</p>
        )}
      </div>
    </Modal>
  );
}
