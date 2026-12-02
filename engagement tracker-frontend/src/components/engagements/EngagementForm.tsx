"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import type { AttachmentRecord } from "@/interfaces/attachment";
import type { CategoryRecord } from "@/interfaces/category";
import type { ContactRecord } from "@/interfaces/contact";
import type { EngagementRecord, EngagementStatus } from "@/interfaces/engagement";
import type { FacultyRecord } from "@/interfaces/faculty";
import type { OrganizationRecord } from "@/interfaces/organization";
import type { ProgramRecord } from "@/interfaces/program";
import { deleteAttachment, uploadAttachment } from "@/lib/api/attachment";
import {
  addBusinessAssistanceDetails,
  addEngagement,
  addOrganizationalDetails,
  addSpeakingDetails,
  updateBusinessAssistanceDetails,
  updateEngagement,
  updateSpeakingDetails,
} from "@/lib/api/engagement";
import { Checkbox } from "@/components/auth/Checkbox";
import { Combobox, MultiCombobox } from "@/components/auth/Combobox";
import { Field } from "@/components/auth/Field";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { Textarea } from "@/components/auth/Textarea";
import { CheckCircleIcon } from "@/components/auth/icons";
import { EngagementAttachments } from "./EngagementAttachments";

const STATUS_LABELS: Record<EngagementStatus, string> = {
  PLANNED: "Planned",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

const MAX_ATTACHMENT_SIZE_BYTES = 15 * 1024 * 1024;
const ACCEPTED_ATTACHMENT_EXTENSIONS = [".pdf", ".csv", ".xls", ".xlsx", ".doc", ".docx"];

type FormState = {
  programIds: string[];
  categoryId: string;
  status: EngagementStatus;
  date: string;
  notes: string;
  venueAddress: string;
  venueCity: string;
  venueState: string;
  venueZipCode: string;
  venueCounty: string;
  organizationId: string;
  contactIds: string[];
  facultyIds: string[];
  presentationName: string;
  isVirtual: boolean;
  studentParticipants: string;
  nonStudentParticipants: string;
  fullTimeEmployeeCount: string;
  partTimeEmployeeCount: string;
};

function toFormState(engagement?: EngagementRecord): FormState {
  return {
    programIds: engagement?.programs.map((program) => program.id) ?? [],
    categoryId: engagement?.categoryId ?? "",
    status: engagement?.status ?? "COMPLETED",
    date: engagement?.date ? engagement.date.slice(0, 10) : "",
    notes: engagement?.notes ?? "",
    venueAddress: engagement?.venueAddress ?? "",
    venueCity: engagement?.venueCity ?? "",
    venueState: engagement?.venueState ?? "",
    venueZipCode: engagement?.venueZipCode ?? "",
    venueCounty: engagement?.venueCounty ?? "",
    organizationId: engagement?.organizationId ?? "",
    contactIds: engagement?.contacts.map((contact) => contact.id) ?? [],
    facultyIds: engagement?.faculty.map((member) => member.id) ?? [],
    presentationName: engagement?.speaking?.presentationName ?? "",
    isVirtual: engagement?.speaking?.isVirtual ?? false,
    studentParticipants: engagement?.speaking?.studentParticipants?.toString() ?? "",
    nonStudentParticipants: engagement?.speaking?.nonStudentParticipants?.toString() ?? "",
    fullTimeEmployeeCount: engagement?.business?.fullTimeEmployeeCount?.toString() ?? "",
    partTimeEmployeeCount: engagement?.business?.partTimeEmployeeCount?.toString() ?? "",
  };
}

function nonEmpty(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function EngagementForm({
  engagement,
  programs,
  categories,
  faculty,
  organizations,
  contacts,
  attachments,
}: {
  engagement?: EngagementRecord;
  programs: ProgramRecord[];
  categories: CategoryRecord[];
  faculty: FacultyRecord[];
  organizations: OrganizationRecord[];
  contacts: ContactRecord[];
  attachments?: AttachmentRecord[];
}) {
  const router = useRouter();
  const isEdit = Boolean(engagement);
  const [form, setForm] = useState<FormState>(() => toFormState(engagement));
  const [programError, setProgramError] = useState<string | undefined>();
  const [categoryError, setCategoryError] = useState<string | undefined>();
  const [dateError, setDateError] = useState<string | undefined>();
  const [organizationError, setOrganizationError] = useState<string | undefined>();
  const [presentationError, setPresentationError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");
  const [existingAttachments, setExistingAttachments] = useState<AttachmentRecord[]>(
    attachments ?? [],
  );
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [attachmentError, setAttachmentError] = useState<string | undefined>();

  const selectedCategory = categories.find((category) => category.id === form.categoryId);
  const categoryKey = selectedCategory?.key;

  // Deactivated organizations are not suggested, unless this engagement already belongs to one.
  const filterOrganizations = organizations.filter((org) => org.deletedAt === null || org.id === form.organizationId);
  // Deactivated contacts are not suggested, unless this engagement already uses one (so the link stays visible).
  const contactsForOrganization = contacts.filter(
    (contact) =>
      contact.organizationId === form.organizationId &&
      (contact.deletedAt === null || form.contactIds.includes(contact.id)),
  );
  
  function updateField<K extends keyof FormState>(field: K) {
    return (
      event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
    ) => {
      const value =
        event.target instanceof HTMLInputElement && event.target.type === "checkbox"
          ? event.target.checked
          : event.target.value;
      setForm((prev) => ({ ...prev, [field]: value }) as FormState);
    };
  }

  function setField<K extends keyof FormState>(field: K) {
    return (value: FormState[K]) => setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleFilesAdded(files: File[]) {
    const validFiles: File[] = [];
    let rejectionMessage: string | undefined;
    for (const file of files) {
      const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
      if (!ACCEPTED_ATTACHMENT_EXTENSIONS.includes(extension)) {
        rejectionMessage = `${file.name} isn't a supported file type.`;
        continue;
      }
      if (file.size > MAX_ATTACHMENT_SIZE_BYTES) {
        rejectionMessage = `${file.name} is larger than 15 MB.`;
        continue;
      }
      validFiles.push(file);
    }
    setAttachmentError(rejectionMessage);
    if (validFiles.length > 0) {
      setPendingFiles((prev) => [...prev, ...validFiles]);
    }
  }

  function handleRemovePendingFile(index: number) {
    setPendingFiles((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleRemoveAttachment(attachmentId: string) {
    if (!engagement) return;
    try {
      await deleteAttachment(engagement.id, attachmentId);
      setExistingAttachments((prev) => prev.filter((item) => item.id !== attachmentId));
    } catch {
      setAttachmentError("Couldn't remove that file. Please try again.");
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    let hasError = false;
    if (form.programIds.length === 0) {
      setProgramError("Select at least one program.");
      hasError = true;
    } else {
      setProgramError(undefined);
    }
    if (!form.categoryId) {
      setCategoryError("Select a category.");
      hasError = true;
    } else {
      setCategoryError(undefined);
    }
    if (!form.organizationId) {
      setOrganizationError("Select an organization.");
      hasError = true;
    } else {
      setOrganizationError(undefined);
    }
    if (!form.date) {
      setDateError("Select the date of the engagement.");
      hasError = true;
    } else {
      setDateError(undefined);
    }
    if (categoryKey === "SPEAKING" && !form.presentationName.trim()) {
      setPresentationError("Presentation name is required.");
      hasError = true;
    } else {
      setPresentationError(undefined);
    }
    if (hasError) return;
    setFormError(undefined);

    const engagementPayload = {
      programIds: form.programIds,
      categoryId: form.categoryId,
      status: form.status,
      date: form.date,
      notes: nonEmpty(form.notes),
      venueAddress: nonEmpty(form.venueAddress),
      venueCity: nonEmpty(form.venueCity),
      venueState: nonEmpty(form.venueState),
      venueZipCode: nonEmpty(form.venueZipCode),
      venueCounty: nonEmpty(form.venueCounty),
      organizationId: form.organizationId,
      contactIds: form.contactIds,
      facultyIds: form.facultyIds,
    };

    setStatus("loading");
    try {
      let engagementId: string;
      if (isEdit && engagement) {
        await updateEngagement(engagement.id, engagementPayload);
        engagementId = engagement.id;
      } else {
        engagementId = (await addEngagement(engagementPayload)).id;
      }

      if (categoryKey === "SPEAKING") {
        const speakingPayload = {
          engagementId,
          presentationName: form.presentationName.trim(),
          isVirtual: form.isVirtual,
          studentParticipants: form.studentParticipants ? Number(form.studentParticipants) : undefined,
          nonStudentParticipants: form.nonStudentParticipants
            ? Number(form.nonStudentParticipants)
            : undefined,
        };
        if (engagement?.speaking) {
          await updateSpeakingDetails(engagement.speaking.id, speakingPayload);
        } else {
          await addSpeakingDetails(speakingPayload);
        }
      } else if (categoryKey === "ORGANIZATIONAL") {
        if (!engagement?.organizational) {
          await addOrganizationalDetails({ engagementId });
        }
      } else if (categoryKey === "BUSINESS_ASSISTANCE") {
        const businessPayload = {
          engagementId,
          fullTimeEmployeeCount: Number(form.fullTimeEmployeeCount || 0),
          partTimeEmployeeCount: Number(form.partTimeEmployeeCount || 0),
        };
        if (engagement?.business) {
          await updateBusinessAssistanceDetails(engagement.business.id, businessPayload);
        } else {
          await addBusinessAssistanceDetails(businessPayload);
        }
      }

      if (pendingFiles.length > 0) {
        try {
          await Promise.all(pendingFiles.map((file) => uploadAttachment(engagementId, file)));
          setPendingFiles([]);
        } catch {
          setAttachmentError("Engagement saved, but some files failed to upload.");
        }
      }

      if (isEdit) router.refresh();
      setStatus("done");
    } catch (error) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setFormError(
          error.response?.data?.message ?? "Something went wrong. Please try again.",
        );
      } else {
        setFormError("Something went wrong. Please try again.");
      }
      setStatus("idle");
    }
  }

  const VENUE_FIELDS = [
    ["venueAddress", "address"],
    ["venueCity", "city"],
    ["venueCounty", "county"],
    ["venueState", "state"],
    ["venueZipCode", "zipCode"],
  ] as const;

  // Autofills the venue from the organization's address. A venue field is only replaced when it is
  // empty or still holds the previous organization's value, so anything typed by hand is kept.
  function venueFromOrganization(prev: FormState, organizationId: string): Partial<FormState> {
    const previous = organizations.find((org) => org.id === prev.organizationId);
    const next = organizations.find((org) => org.id === organizationId);
    const patch: Partial<FormState> = {};
    for (const [venueKey, orgKey] of VENUE_FIELDS) {
      const current = prev[venueKey];
      if (current === "" || current === (previous?.[orgKey] ?? "")) {
        patch[venueKey] = next?.[orgKey] ?? "";
      }
    }
    return patch;
  }

  function handleOrganizationChange(organizationId: string) {
    setOrganizationError(undefined);
    setForm((prev) => ({
      ...prev,
      ...venueFromOrganization(prev, organizationId),
      organizationId,
      contactIds: prev.contactIds.filter((contactId) =>
        contacts.some(
          (contact) =>
            contact.id === contactId &&
            contact.organizationId === organizationId
        )
      ),
    }));
  }

  if (status === "done") {
    return (
      <div className="flex flex-col items-start gap-5">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-milestone-purple/10 text-milestone-purple">
          <CheckCircleIcon className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-[17px] font-semibold text-milestone-ink">
            {isEdit ? "Changes saved" : "Engagement recorded"}
          </h2>
          <p className="mt-1.5 text-[14.5px] leading-relaxed text-milestone-ink-muted">
            {isEdit
              ? "This engagement has been updated."
              : "The engagement has been added to this fiscal year's report."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {!isEdit ? (
            <button
              type="button"
              onClick={() => {
                setForm(toFormState());
                setExistingAttachments([]);
                setPendingFiles([]);
                setAttachmentError(undefined);
                setStatus("idle");
              }}
              className="text-[13px] font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold"
            >
              Record another engagement
            </button>
          ) : null}
          <Link
            href="/engagements"
            className="text-[13px] font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold"
          >
            {isEdit ? "Back to all engagements" : "View all engagements"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form className="flex flex-col gap-5" noValidate onSubmit={handleSubmit}>
      <p className="text-[12.5px] text-milestone-ink-muted">
        <span aria-hidden="true" className="text-milestone-danger">*</span> Required field
      </p>

      <MultiCombobox
        id="programIds"
        label="Programs"
        required
        values={form.programIds}
        onChange={setField("programIds")}
        options={programs.map((program) => ({
          value: program.id,
          label: `${program.name}${!program.isActive ? " (deactivated)" : ""}`,
        }))}
        placeholder="Search programs…"
        error={programError}
        emptyText="No programs available."
      />

      <Combobox
        id="categoryId"
        name="categoryId"
        label="Category"
        required
        value={form.categoryId}
        onChange={setField("categoryId")}
        options={categories.map((category) => ({
          value: category.id,
          label: `${category.name}${!category.isActive ? " (deactivated)" : ""}`,
        }))}
        placeholder="Choose a category…"
        error={categoryError}
        disabled={isEdit}
      />
      {isEdit ? (
        <p className="-mt-3 text-[12.5px] text-milestone-ink-muted">
          Category can&apos;t be changed after an engagement is recorded.
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field
          id="date"
          name="date"
          label="Date"
          required
          type="date"
          value={form.date}
          onChange={(event) => {
            setDateError(undefined);
            updateField("date")(event);
          }}
          error={dateError}
        />
        <Combobox
          id="status"
          name="status"
          label="Status"
          required
          value={form.status}
          onChange={(value) => setField("status")(value as EngagementStatus)}
          options={(Object.keys(STATUS_LABELS) as EngagementStatus[]).map((value) => ({
            value,
            label: STATUS_LABELS[value],
          }))}
        />
      </div>

      {categoryKey === "SPEAKING" ? (
        <div className="flex flex-col gap-5 rounded-sm bg-milestone-surface/60 p-4">
          <Field
            id="presentationName"
            name="presentationName"
            label="Presentation name"
            required
            value={form.presentationName}
            onChange={updateField("presentationName")}
            error={presentationError}
          />
          <Checkbox
            id="isVirtual"
            name="isVirtual"
            label="This was a virtual presentation"
            checked={form.isVirtual}
            onChange={updateField("isVirtual")}
          />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field
              id="studentParticipants"
              name="studentParticipants"
              label="Student participants"
              type="number"
              min={0}
              value={form.studentParticipants}
              onChange={updateField("studentParticipants")}
            />
            <Field
              id="nonStudentParticipants"
              name="nonStudentParticipants"
              label="Non-student participants"
              type="number"
              min={0}
              value={form.nonStudentParticipants}
              onChange={updateField("nonStudentParticipants")}
            />
          </div>
        </div>
      ) : null}

      {categoryKey === "BUSINESS_ASSISTANCE" ? (
        <div className="grid grid-cols-1 gap-5 rounded-sm border border-milestone-line bg-milestone-surface/60 p-4 sm:grid-cols-2">
          <Field
            id="fullTimeEmployeeCount"
            name="fullTimeEmployeeCount"
            label="Full-time employees"
            type="number"
            min={0}
            value={form.fullTimeEmployeeCount}
            onChange={updateField("fullTimeEmployeeCount")}
          />
          <Field
            id="partTimeEmployeeCount"
            name="partTimeEmployeeCount"
            label="Part-time employees"
            type="number"
            min={0}
            value={form.partTimeEmployeeCount}
            onChange={updateField("partTimeEmployeeCount")}
          />
        </div>
      ) : null}

      <Combobox
        id="organizationId"
        name="organizationId"
        label="Organization"
        required
        error={organizationError}
        value={form.organizationId}
        onChange={handleOrganizationChange}
        options={filterOrganizations.map((org) => ({
          value: org.id,
          label: `${org.name}${org.deletedAt ? " (deactivated)" : ""}`,
        }))}
        placeholder="Select an organization…"
        emptyText="No organizations available."
      />

      <MultiCombobox
        id="contactIds"
        label="Contacts"
        values={form.contactIds}
        onChange={setField("contactIds")}
        options={contactsForOrganization.map((contact) => ({
          value: contact.id,
          label: `${contact.firstName} ${contact.lastName}${contact.deletedAt ? " (deactivated)" : ""}`,
        }))}
        placeholder="Search contacts…"
        emptyText="No contacts available."
      />

      <MultiCombobox
        id="facultyIds"
        label="Faculty"
        values={form.facultyIds}
        onChange={setField("facultyIds")}
        options={faculty.map((member) => ({
          value: member.id,
          label: `${member.name} — ${member.area}`,
        }))}
        placeholder="Search faculty…"
        emptyText="No faculty available."
      />

      <Field
        id="venueAddress"
        name="venueAddress"
        label="Venue address"
        value={form.venueAddress}
        onChange={updateField("venueAddress")}
      />
      {organizations.find((org) => org.id === form.organizationId)?.address ? (
        <p className="-mt-3 text-[12.5px] text-milestone-ink-muted">
          Filled from the organization&apos;s address. Edit any field if the event is held elsewhere.
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field
          id="venueCity"
          name="venueCity"
          label="Venue city"
          value={form.venueCity}
          onChange={updateField("venueCity")}
        />
        <Field
          id="venueCounty"
          name="venueCounty"
          label="Venue county"
          value={form.venueCounty}
          onChange={updateField("venueCounty")}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field
          id="venueState"
          name="venueState"
          label="Venue state"
          placeholder="IA"
          value={form.venueState}
          onChange={updateField("venueState")}
        />
        <Field
          id="venueZipCode"
          name="venueZipCode"
          label="Venue ZIP code"
          value={form.venueZipCode}
          onChange={updateField("venueZipCode")}
        />
      </div>

      <Textarea
        id="notes"
        name="notes"
        label="Notes"
        value={form.notes}
        onChange={updateField("notes")}
      />

      <EngagementAttachments
        attachments={existingAttachments}
        pendingFiles={pendingFiles}
        onFilesAdded={handleFilesAdded}
        onRemovePendingFile={handleRemovePendingFile}
        onRemoveAttachment={handleRemoveAttachment}
        error={attachmentError}
      />

      {formError ? (
        <p
          role="alert"
          className="rounded-sm border border-milestone-danger/30 bg-milestone-danger/5 px-3.5 py-2.5 text-[13px] text-milestone-danger"
        >
          {formError}
        </p>
      ) : null}

      <SubmitButton loading={status === "loading"} className="mt-1">
        {status === "loading"
          ? isEdit
            ? "Saving…"
            : "Recording…"
          : isEdit
            ? "Save changes"
            : "Record engagement"}
      </SubmitButton>
    </form>
  );
}
