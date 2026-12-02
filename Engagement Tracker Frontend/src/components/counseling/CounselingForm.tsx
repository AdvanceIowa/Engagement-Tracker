"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { addCounseling, updateCounseling } from "@/lib/api/counseling";
import type { CounselingRecord } from "@/interfaces/counseling";
import { Field } from "@/components/auth/Field";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { CheckCircleIcon } from "@/components/auth/icons";

export function CounselingForm({ counseling }: { counseling?: CounselingRecord }) {
  const router = useRouter();
  const isEdit = Boolean(counseling);
  const [name, setName] = useState(counseling?.name ?? "");
  const [nameError, setNameError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim()) {
      setNameError("Counseling name is required.");
      return;
    }
    setNameError(undefined);
    setFormError(undefined);

    setStatus("loading");
    try {
      if (isEdit && counseling) {
        await updateCounseling(counseling.id, { name: name.trim() });
        router.refresh();
      } else {
        await addCounseling({ name: name.trim() });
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
            {isEdit ? "Changes saved" : "Counseling added"}
          </h2>
          <p className="mt-1.5 text-[14.5px] leading-relaxed text-milestone-ink-muted">
            <span className="font-medium text-milestone-ink">{name}</span>{" "}
            {isEdit ? "has been updated." : "is now available for engagements."}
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
              Add another counseling
            </button>
          ) : null}
          <Link
            href="/counseling"
            className="text-[13px] font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold"
          >
            {isEdit ? "Back to all counseling" : "View all counseling"}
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
        label="Counseling name"
        required
        placeholder="Financial Counseling"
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
            : "Add counseling"}
      </SubmitButton>
    </form>
  );
}
