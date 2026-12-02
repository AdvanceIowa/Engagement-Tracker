"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { addOrganization, updateOrganization } from "@/lib/api/organization";
import type { OrganizationRecord, OrganizationType } from "@/interfaces/organization";
import { Combobox } from "@/components/auth/Combobox";
import { Field } from "@/components/auth/Field";
import { Textarea } from "@/components/auth/Textarea";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { CheckCircleIcon } from "@/components/auth/icons";

const TYPE_LABELS: Record<OrganizationType, string> = {
  ESOP: "ESOP",
  FAMILY_OWNED: "Family-owned",
  PRIVATELY_OWNED: "Privately owned",
  OTHER: "Other",
};

type FormState = {
  name: string;
  type: OrganizationType | "";
  website: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  county: string;
  notes: string;
};

function toFormState(organization?: OrganizationRecord): FormState {
  return {
    name: organization?.name ?? "",
    type: organization?.type ?? "",
    website: organization?.website ?? "",
    phone: organization?.phone ?? "",
    address: organization?.address ?? "",
    city: organization?.city ?? "",
    state: organization?.state ?? "",
    zipCode: organization?.zipCode ?? "",
    county: organization?.county ?? "",
    notes: organization?.notes ?? "",
  };
}

function nonEmpty(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function OrganizationForm({ organization }: { organization?: OrganizationRecord }) {
  const router = useRouter();
  const isEdit = Boolean(organization);
  const [form, setForm] = useState<FormState>(() => toFormState(organization));
  const [nameError, setNameError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");

  function updateField(field: keyof FormState) {
    return (
      event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
    ) => setForm((prev) => ({ ...prev, [field]: event.target.value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.name.trim()) {
      setNameError("Organization name is required.");
      return;
    }
    if (form.type && !Object.keys(TYPE_LABELS).includes(form.type)) {
      setFormError("Please select a valid organization type.");
      return;
    }
    setNameError(undefined);
    setFormError(undefined);

    const payload = {
      name: form.name.trim(),
      type: form.type || undefined,
      website: nonEmpty(form.website),
      phone: nonEmpty(form.phone),
      address: nonEmpty(form.address),
      city: nonEmpty(form.city),
      state: nonEmpty(form.state),
      zipCode: nonEmpty(form.zipCode),
      county: nonEmpty(form.county),
      notes: nonEmpty(form.notes),
    };

    setStatus("loading");
    try {
      if (isEdit && organization) {
        await updateOrganization(organization.id, payload);
        router.refresh();
      } else {
        await addOrganization(payload);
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
            {isEdit ? "Changes saved" : "Organization added"}
          </h2>
          <p className="mt-1.5 text-[14.5px] leading-relaxed text-milestone-ink-muted">
            <span className="font-medium text-milestone-ink">{form.name}</span>{" "}
            {isEdit ? "has been updated." : "is now in Milestone."}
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
              Add another organization
            </button>
          ) : null}
          <Link
            href="/organizations"
            className="text-[13px] font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold"
          >
            {isEdit ? "Back to all organizations" : "View all organizations"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form className="flex flex-col gap-5" noValidate onSubmit={handleSubmit}>
      <Field
        id="name"
        name="name"
        label="Organization name"
        required
        placeholder="Cedar Valley Manufacturing"
        value={form.name}
        onChange={updateField("name")}
        error={nameError}
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Combobox
          id="type"
          name="type"
          label="Type"
          value={form.type}
          onChange={(value) => setForm((prev) => ({ ...prev, type: value as OrganizationType | "" }))}
          options={(Object.keys(TYPE_LABELS) as OrganizationType[]).map((value) => ({
            value,
            label: TYPE_LABELS[value],
          }))}
          placeholder="Not specified"
          clearable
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

      <Field
        id="website"
        name="website"
        label="Website"
        placeholder="https://example.org"
        value={form.website}
        onChange={updateField("website")}
      />

      <Field
        id="address"
        name="address"
        label="Address"
        placeholder="123 Main St"
        value={form.address}
        onChange={updateField("address")}
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field
          id="city"
          name="city"
          label="City"
          value={form.city}
          onChange={updateField("city")}
        />
        <Field
          id="county"
          name="county"
          label="County"
          value={form.county}
          onChange={updateField("county")}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field
          id="state"
          name="state"
          label="State"
          placeholder="IA"
          value={form.state}
          onChange={updateField("state")}
        />
        <Field
          id="zipCode"
          name="zipCode"
          label="ZIP code"
          value={form.zipCode}
          onChange={updateField("zipCode")}
        />
      </div>

      <Textarea
        id="notes"
        name="notes"
        label="Notes"
        placeholder="Anything worth remembering about this organization…"
        value={form.notes}
        onChange={updateField("notes")}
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
            : "Adding…"
          : isEdit
            ? "Save changes"
            : "Add organization"}
      </SubmitButton>
    </form>
  );
}
