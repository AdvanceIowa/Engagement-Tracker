"use client";

import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { addContact, updateContact } from "@/lib/api/contact";
import { EMAIL_PATTERN } from "@/lib/validation";
import type { ContactRecord } from "@/interfaces/contact";
import type { OrganizationRecord } from "@/interfaces/organization";
import { Combobox } from "@/components/auth/Combobox";
import { Field } from "@/components/auth/Field";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { CheckCircleIcon } from "@/components/auth/icons";

type FormState = {
  firstName: string;
  lastName: string;
  title: string;
  email: string;
  phone: string;
  organizationId: string;
};

type Errors = Partial<Record<keyof FormState, string>>;

function toFormState(contact?: ContactRecord): FormState {
  return {
    firstName: contact?.firstName ?? "",
    lastName: contact?.lastName ?? "",
    title: contact?.title ?? "",
    email: contact?.email ?? "",
    phone: contact?.phone ?? "",
    organizationId: contact?.organizationId ?? "",
  };
}

function nonEmpty(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function ContactForm({
  contact,
  organizations,
}: {
  contact?: ContactRecord;
  organizations: OrganizationRecord[];
}) {
  const router = useRouter();
  const isEdit = Boolean(contact);
  const [form, setForm] = useState<FormState>(() => toFormState(contact));
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | undefined>();
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");

  const organizationOptions = useMemo(() => {
    const active = organizations
      .filter((org) => !org.deletedAt)
      .map((org) => ({ id: org.id, name: org.name, deactivated: false }));

    if (contact && !active.some((org) => org.id === contact.organizationId)) {
      return [{ ...contact.organization, deactivated: true }, ...active];
    }
    return active;
  }, [organizations, contact]);

  function updateField(field: keyof FormState) {
    return (
      event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
    ) => setForm((prev) => ({ ...prev, [field]: event.target.value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: Errors = {};
    if (!form.firstName.trim()) nextErrors.firstName = "First name is required.";
    if (!form.lastName.trim()) nextErrors.lastName = "Last name is required.";
    if (!form.organizationId) nextErrors.organizationId = "Choose an organization.";
    if (form.email && !EMAIL_PATTERN.test(form.email)) {
      nextErrors.email = "Enter a valid email address.";
    }

    setErrors(nextErrors);
    setFormError(undefined);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      title: nonEmpty(form.title),
      email: nonEmpty(form.email),
      phone: nonEmpty(form.phone),
      organizationId: form.organizationId,
    };

    setStatus("loading");
    try {
      if (isEdit && contact) {
        await updateContact(contact.id, payload);
        router.refresh();
      } else {
        await addContact(payload);
      }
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

  if (status === "done") {
    return (
      <div className="flex flex-col items-start gap-5">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-milestone-purple/10 text-milestone-purple">
          <CheckCircleIcon className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-[17px] font-semibold text-milestone-ink">
            {isEdit ? "Changes saved" : "Contact added"}
          </h2>
          <p className="mt-1.5 text-[14.5px] leading-relaxed text-milestone-ink-muted">
            <span className="font-medium text-milestone-ink">
              {form.firstName} {form.lastName}
            </span>{" "}
            {isEdit ? "has been updated." : "has been added."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {!isEdit ? (
            <button
              type="button"
              onClick={() => {
                setForm(toFormState());
                setStatus("idle");
              }}
              className="text-[13px] font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold"
            >
              Add another contact
            </button>
          ) : null}
          <Link
            href="/contacts"
            className="text-[13px] font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold"
          >
            {isEdit ? "Back to all contacts" : "View all contacts"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form className="flex flex-col gap-5" noValidate onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field
          id="firstName"
          name="firstName"
          label="First name"
          required
          value={form.firstName}
          onChange={updateField("firstName")}
          error={errors.firstName}
        />
        <Field
          id="lastName"
          name="lastName"
          label="Last name"
          required
          value={form.lastName}
          onChange={updateField("lastName")}
          error={errors.lastName}
        />
      </div>

      <Combobox
        id="organizationId"
        name="organizationId"
        label="Organization"
        required
        value={form.organizationId}
        onChange={(value) => setForm((prev) => ({ ...prev, organizationId: value }))}
        options={organizationOptions.map((org) => ({
          value: org.id,
          label: `${org.name}${org.deactivated ? " (deactivated)" : ""}`,
        }))}
        placeholder="Choose an organization…"
        error={errors.organizationId}
      />

      <Field
        id="title"
        name="title"
        label="Title"
        placeholder="Operations Manager"
        value={form.title}
        onChange={updateField("title")}
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field
          id="email"
          name="email"
          label="Email"
          type="email"
          value={form.email}
          onChange={updateField("email")}
          error={errors.email}
        />
        <Field
          id="phone"
          name="phone"
          label="Phone"
          type="tel"
          placeholder="(555) 555-5555"
          value={form.phone}
          onChange={updateField("phone")}
        />
      </div>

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
            : "Adding…"
          : isEdit
            ? "Save changes"
            : "Add contact"}
      </SubmitButton>
    </form>
  );
}
