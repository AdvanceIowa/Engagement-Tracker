"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { addIndustry, updateIndustry } from "@/lib/api/industry";
import type { IndustryRecord } from "@/interfaces/industry";
import { Field } from "@/components/auth/Field";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { CheckCircleIcon } from "@/components/auth/icons";

export function IndustryForm({ industry }: { industry?: IndustryRecord }) {
  const router = useRouter();
  const isEdit = Boolean(industry);
  const [name, setName] = useState(industry?.name ?? "");
  const [nameError, setNameError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim()) {
      setNameError("Industry name is required.");
      return;
    }
    setNameError(undefined);
    setFormError(undefined);

    setStatus("loading");
    try {
      if (isEdit && industry) {
        await updateIndustry(industry.id, { name: name.trim() });
        router.refresh();
      } else {
        await addIndustry({ name: name.trim() });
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
            {isEdit ? "Changes saved" : "Industry added"}
          </h2>
          <p className="mt-1.5 text-[14.5px] leading-relaxed text-milestone-ink-muted">
            <span className="font-medium text-milestone-ink">{name}</span>{" "}
            {isEdit ? "has been updated." : "is now available for organizations."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {!isEdit ? (
            <button
              type="button"
              onClick={() => {
                setName("");
                setStatus("idle");
              }}
              className="text-[13px] font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold"
            >
              Add another industry
            </button>
          ) : null}
          <Link
            href="/industries"
            className="text-[13px] font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold"
          >
            {isEdit ? "Back to all industries" : "View all industries"}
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
        label="Industry name"
        required
        placeholder="Manufacturing"
        value={name}
        onChange={(event) => setName(event.target.value)}
        error={nameError}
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
            : "Add industry"}
      </SubmitButton>
    </form>
  );
}
