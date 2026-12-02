"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { addCategory, updateCategory } from "@/lib/api/category";
import type { CategoryRecord } from "@/interfaces/category";
import { Field } from "@/components/auth/Field";
import { Textarea } from "@/components/auth/Textarea";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { CheckCircleIcon } from "@/components/auth/icons";

export function CategoryForm({ category }: { category?: CategoryRecord }) {
  const router = useRouter();
  const isEdit = Boolean(category);
  const [key, setKey] = useState(category?.key ?? "");
  const [name, setName] = useState(category?.name ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const [keyError, setKeyError] = useState<string | undefined>();
  const [nameError, setNameError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    let hasError = false;
    if (!key.trim()) {
      setKeyError("Category key is required.");
      hasError = true;
    } else {
      setKeyError(undefined);
    }
    if (!name.trim()) {
      setNameError("Category name is required.");
      hasError = true;
    } else {
      setNameError(undefined);
    }
    if (hasError) return;
    setFormError(undefined);

    setStatus("loading");
    try {
      const payload = {
        key: key.trim(),
        name: name.trim(),
        description: description.trim() || undefined,
      };
      if (isEdit && category) {
        await updateCategory(category.id, payload);
        router.refresh();
      } else {
        await addCategory(payload);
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
            {isEdit ? "Changes saved" : "Category added"}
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
                setKey("");
                setName("");
                setDescription("");
                setStatus("idle");
              }}
              className="text-[13px] font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold"
            >
              Add another category
            </button>
          ) : null}
          <Link
            href="/categories"
            className="text-[13px] font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold"
          >
            {isEdit ? "Back to all categories" : "View all categories"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form className="flex flex-col gap-5" noValidate onSubmit={handleSubmit}>
      <Field
        id="key"
        name="key"
        label="Category key"
        required
        placeholder="SPEAKING"
        value={key}
        onChange={(event) => setKey(event.target.value)}
        error={keyError}
        disabled={isEdit}
      />
      <Field
        id="name"
        name="name"
        label="Category name"
        required
        placeholder="Speaking"
        value={name}
        onChange={(event) => setName(event.target.value)}
        error={nameError}
      />
      <Textarea
        id="description"
        name="description"
        label="Description"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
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
            : "Add category"}
      </SubmitButton>
    </form>
  );
}
