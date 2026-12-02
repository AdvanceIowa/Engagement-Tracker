"use client";

import { useState, type ReactNode } from "react";
import type { EngagementRecord, EngagementStatus } from "@/interfaces/engagement";
import { Modal } from "@/components/shared/Modal";
import { EngagementPeopleModal } from "@/components/engagements/EngagementPeopleModal";
import { EngagementPersonModal, type PersonRef } from "@/components/engagements/EngagementPersonModal";
import {
  AuditIcon,
  BuildingIcon,
  ContactIcon,
  GraduationCapIcon,
  PaperclipIcon,
  TagIcon,
} from "@/components/shell/icons";

const STATUS_STYLES: Record<EngagementStatus, string> = {
  PLANNED: "border-milestone-gold/40 bg-milestone-gold/15 text-milestone-purple-deep",
  COMPLETED: "border-milestone-success/25 bg-milestone-success/10 text-milestone-success",
  CANCELLED: "border-milestone-ink-muted/20 bg-milestone-ink-muted/10 text-milestone-ink-muted",
};

const STATUS_LABELS: Record<EngagementStatus, string> = {
  PLANNED: "Planned",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function Fact({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="[font-family:var(--font-plex-mono)] text-[10.5px] font-medium uppercase tracking-[0.12em] text-milestone-ink-muted">
        {label}
      </dt>
      <dd className="mt-0.5 min-w-0 text-[13.5px] text-milestone-ink">{value}</dd>
    </div>
  );
}

function InfoGroup({
  icon,
  title,
  children,
  className,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={className}>
      <h3 className="[font-family:var(--font-plex-mono)] mb-2.5 flex items-center gap-1.5 text-[10.5px] font-medium uppercase tracking-[0.12em] text-milestone-ink-muted">
        <span className="text-milestone-purple">{icon}</span>
        {title}
      </h3>
      {children}
    </section>
  );
}

const PEOPLE_CHIP_LIMIT = 4;

function ChipList({
  items,
  limit,
  onShowMore,
}: {
  items: string[];
  limit?: number;
  onShowMore?: () => void;
}) {
  if (items.length === 0) return <p className="text-[13.5px] text-milestone-ink-muted">—</p>;

  const visible = limit ? items.slice(0, limit) : items;
  const remaining = items.length - visible.length;

  return (
    <div className="flex flex-wrap gap-1.5">
      {visible.map((item) => (
        <span
          key={item}
          className="inline-flex max-w-full items-center rounded-sm bg-milestone-surface px-2.5 py-1 text-[13px] text-milestone-ink"
        >
          <span className="truncate">{item}</span>
        </span>
      ))}
      {remaining > 0 ? (
        <button
          type="button"
          onClick={onShowMore}
          className="inline-flex items-center rounded-sm px-1 py-1 text-[13px] font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold"
        >
          +{remaining} more
        </button>
      ) : null}
    </div>
  );
}

function PersonChipList<T extends { id: string }>({
  people,
  limit,
  getLabel,
  onSelect,
  onShowMore,
}: {
  people: T[];
  limit: number;
  getLabel: (person: T) => string;
  onSelect: (person: T) => void;
  onShowMore: () => void;
}) {
  if (people.length === 0) return <p className="text-[13.5px] text-milestone-ink-muted">—</p>;

  const visible = people.slice(0, limit);
  const remaining = people.length - visible.length;

  return (
    <div className="flex flex-wrap gap-1.5">
      {visible.map((person) => (
        <button
          key={person.id}
          type="button"
          onClick={() => onSelect(person)}
          className="inline-flex max-w-full items-center rounded-sm bg-milestone-surface px-2.5 py-1 text-[13px] text-milestone-ink transition-colors hover:bg-milestone-line/60"
        >
          <span className="truncate">{getLabel(person)}</span>
        </button>
      ))}
      {remaining > 0 ? (
        <button
          type="button"
          onClick={onShowMore}
          className="inline-flex items-center rounded-sm px-1 py-1 text-[13px] font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold"
        >
          +{remaining} more
        </button>
      ) : null}
    </div>
  );
}

export function EngagementDetailsModal({
  engagement,
  onClose,
}: {
  engagement: EngagementRecord;
  onClose: () => void;
}) {
  const venue = [
    engagement.venueAddress,
    [engagement.venueCity, engagement.venueState].filter(Boolean).join(", "),
    engagement.venueZipCode,
    engagement.venueCounty ? `${engagement.venueCounty} County` : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const programNames = engagement.programs.map((program) => program.name);
  const recorder = `${engagement.createdBy.firstName} ${engagement.createdBy.lastName}`;
  const title =
    engagement.speaking?.presentationName ||
    engagement.organization?.name ||
    engagement.category?.name ||
    "Engagement details";
  const organizationName = engagement.organization?.name;
  const showOrganizationFact = organizationName && organizationName !== title;
  const [showingPeople, setShowingPeople] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<PersonRef | null>(null);

  return (
    <Modal onClose={onClose} title={title} size="lg">
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-milestone-line pb-5">
          <dl className="flex flex-wrap gap-x-6 gap-y-3">
            <Fact label="Date" value={formatDate(engagement.date)} />
            {showOrganizationFact ? <Fact label="Organization" value={organizationName} /> : null}
            <Fact label="Recorded by" value={recorder} />
          </dl>
          <div className="flex items-center gap-2">
            <span className="[font-family:var(--font-plex-mono)] inline-flex items-center rounded-sm border border-milestone-line bg-milestone-surface px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-[0.12em] text-milestone-ink-muted">
              {engagement.category?.name ?? "Engagement"}
            </span>
            <span
              className={`[font-family:var(--font-plex-mono)] inline-flex items-center rounded-sm border px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-[0.12em] ${STATUS_STYLES[engagement.status]}`}
            >
              {STATUS_LABELS[engagement.status]}
            </span>
          </div>
        </div>

        <div className="grid gap-x-10 gap-y-6 lg:grid-cols-2 lg:divide-x lg:divide-milestone-line">
          <div className="space-y-6 lg:pr-10">
            <InfoGroup icon={<TagIcon className="h-3.5 w-3.5" />} title="Programs">
              <ChipList items={programNames} />
            </InfoGroup>

            <InfoGroup icon={<ContactIcon className="h-3.5 w-3.5" />} title="People">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="[font-family:var(--font-plex-mono)] mb-1.5 text-[10px] font-medium uppercase tracking-[0.1em] text-milestone-ink-muted">
                    Contacts
                  </p>
                  <PersonChipList
                    people={engagement.contacts}
                    limit={PEOPLE_CHIP_LIMIT}
                    getLabel={(contact) => `${contact.firstName} ${contact.lastName}`}
                    onSelect={(contact) =>
                      setSelectedPerson({
                        type: "contact",
                        id: contact.id,
                        firstName: contact.firstName,
                        lastName: contact.lastName,
                      })
                    }
                    onShowMore={() => setShowingPeople(true)}
                  />
                </div>
                <div>
                  <p className="[font-family:var(--font-plex-mono)] mb-1.5 text-[10px] font-medium uppercase tracking-[0.1em] text-milestone-ink-muted">
                    Faculty
                  </p>
                  <PersonChipList
                    people={engagement.faculty}
                    limit={PEOPLE_CHIP_LIMIT}
                    getLabel={(member) => member.name}
                    onSelect={(member) => setSelectedPerson({ type: "faculty", record: member })}
                    onShowMore={() => setShowingPeople(true)}
                  />
                </div>
              </div>
            </InfoGroup>

            <InfoGroup icon={<AuditIcon className="h-3.5 w-3.5" />} title="Notes">
              <p className="whitespace-pre-wrap text-[13.5px] leading-relaxed text-milestone-ink">
                {engagement.notes || "—"}
              </p>
            </InfoGroup>
          </div>

          <div className="space-y-6 lg:pl-10">
            <InfoGroup icon={<BuildingIcon className="h-3.5 w-3.5" />} title="Venue">
              <p className="text-[13.5px] leading-relaxed text-milestone-ink">{venue || "—"}</p>
            </InfoGroup>

            {engagement.category?.key === "SPEAKING" && engagement.speaking ? (
              <InfoGroup icon={<GraduationCapIcon className="h-3.5 w-3.5" />} title="Speaking details">
                <dl className="grid grid-cols-3 gap-4">
                  <Fact label="Format" value={engagement.speaking.isVirtual ? "Virtual" : "In person"} />
                  <Fact label="Students" value={engagement.speaking.studentParticipants ?? 0} />
                  <Fact label="Non-students" value={engagement.speaking.nonStudentParticipants ?? 0} />
                </dl>
              </InfoGroup>
            ) : null}

            {engagement.category?.key === "BUSINESS_ASSISTANCE" && engagement.business ? (
              <InfoGroup icon={<BuildingIcon className="h-3.5 w-3.5" />} title="Business details">
                <dl className="grid grid-cols-2 gap-4">
                  <Fact label="Full-time employees" value={engagement.business.fullTimeEmployeeCount} />
                  <Fact label="Part-time employees" value={engagement.business.partTimeEmployeeCount} />
                </dl>
              </InfoGroup>
            ) : null}

            <InfoGroup icon={<PaperclipIcon className="h-3.5 w-3.5" />} title="Attachments">
              {engagement.attachment.length > 0 ? (
                <ul className="divide-y divide-milestone-line rounded-sm border border-milestone-line">
                  {engagement.attachment.map((attachment) => (
                    <li
                      key={attachment.id}
                      className="flex min-w-0 items-center justify-between gap-3 px-3 py-2.5"
                    >
                      <span className="min-w-0 truncate text-[13.5px] text-milestone-ink">
                        {attachment.originalFileName}
                      </span>
                      <a
                        href={attachment.url.replace('/upload/', '/upload/fl_attachment/')}
                        download={attachment.originalFileName}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 text-[13px] font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold"
                      >
                        Download
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[13.5px] text-milestone-ink-muted">No files attached.</p>
              )}
            </InfoGroup>
          </div>
        </div>
      </div>

      {showingPeople ? (
        <EngagementPeopleModal
          contacts={engagement.contacts}
          faculty={engagement.faculty}
          onClose={() => setShowingPeople(false)}
        />
      ) : null}

      {selectedPerson ? (
        <EngagementPersonModal person={selectedPerson} onClose={() => setSelectedPerson(null)} />
      ) : null}
    </Modal>
  );
}
