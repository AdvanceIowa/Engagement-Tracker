"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { addFaculty, updateFaculty } from "@/lib/api/faculty";
import { EMAIL_PATTERN } from "@/lib/validation";
import type { FacultyRecord } from "@/interfaces/faculty";
import { Field } from "@/components/auth/Field";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { CheckCircleIcon } from "@/components/auth/icons";

type FormState = {
  name: string;
  area: string;
  email: string;
  phone: string;
};

type Errors = Partial<Record<keyof FormState, string>>;

function toFormState(faculty?: FacultyRecord): FormState {
  return {
    name: faculty?.name ?? "",
    area: faculty?.area ?? "",
    email: faculty?.email ?? "",
    phone: faculty?.phone ?? "",
  };
}

function nonEmpty(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function FacultyForm({ faculty }: { faculty?: FacultyRecord }) {
  const router = useRouter();
  const isEdit = Boolean(faculty);
  const [form, setForm] = useState<FormState>(() => toFormState(faculty));
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | undefined>();
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");

  function updateField(field: keyof FormState) {
    return (event: ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [field]: event.target.value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: Errors = {};
    if (!form.name.trim()) nextErrors.name = "Name is required.";
    if (!form.area.trim()) nextErrors.area = "Area is required.";
    if (form.email && !EMAIL_PATTERN.test(form.email)) {
      nextErrors.email = "Enter a valid email address.";
    }

    setErrors(nextErrors);
    setFormError(undefined);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      name: form.name.trim(),
      area: form.area.trim(),
      email: nonEmpty(form.email),
      phone: nonEmpty(form.phone),
    };

    setStatus("loading");
    try {
      if (isEdit && faculty) {
        await updateFaculty(faculty.id, payload);
        router.refresh();
      } else {
        await addFaculty(payload);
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
            {isEdit ? "Changes saved" : "Faculty member added"}
          </h2>
          <p className="mt-1.5 text-[14.5px] leading-relaxed text-milestone-ink-muted">
            <span className="font-medium text-milestone-ink">{form.name}</span>{" "}
            {isEdit ? "has been updated." : "is now available for speaking engagements."}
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
              Add another faculty member
            </button>
          ) : null}
          <Link
            href="/faculty"
            className="text-[13px] font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold"
          >
            {isEdit ? "Back to all faculty" : "View all faculty"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form className="flex flex-col gap-5" noValidate onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field
          id="name"
          name="name"
          label="Name"
          required
          value={form.name}
          onChange={updateField("name")}
          error={errors.name}
        />
        <Field
          id="area"
          name="area"
          label="Area"
          required
          placeholder="Accounting"
          value={form.area}
          onChange={updateField("area")}
          error={errors.area}
        />
      </div>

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
            : "Add faculty member"}
      </SubmitButton>
    </form>
  );
}
