import type { Metadata } from "next";
import Link from "next/link";
import { CategoryForm } from "@/components/categories/CategoryForm";
import { ArrowLeftIcon } from "@/components/shell/icons";

export const metadata: Metadata = {
  title: "Add category · Milestone",
  description: "Add an engagement category.",
};

export default function AddCategoryPage() {
  return (
    <div className="max-w-xl">
      <Link
        href="/categories"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-milestone-ink-muted hover:text-milestone-purple"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        All categories
      </Link>

      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-milestone-ink">
        Add a category
      </h1>
      <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
        Categories are the classification engagements are recorded under.
      </p>

      <div className="mt-8">
        <CategoryForm />
      </div>
    </div>
  );
}
