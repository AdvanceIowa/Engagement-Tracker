import type { Metadata } from "next";
import Link from "next/link";
import { getAllCategories } from "@/lib/api/category";
import { CategoriesTable } from "@/components/categories/CategoriesTable";
import { PlusIcon, TagIcon } from "@/components/shell/icons";

export const metadata: Metadata = {
  title: "Categories · Milestone",
  description: "The categories engagements are classified under.",
};

export default async function CategoriesPage() {
  const categories = await getAllCategories();

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-milestone-ink">
            Categories
          </h1>
          <p className="mt-2 max-w-lg text-[14.5px] leading-relaxed text-milestone-ink-muted">
            The categories engagements are classified under, such as Speaking
            or Business Assistance.
          </p>
        </div>
        <Link
          href="/categories/new"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-sm bg-milestone-gold px-4 text-[13.5px] font-semibold text-milestone-purple-deep transition-colors hover:bg-milestone-gold-soft"
        >
          <PlusIcon className="h-4 w-4" />
          Add category
        </Link>
      </div>

      <div className="mt-8 max-w-2xl">
        {categories.length > 0 ? (
          <CategoriesTable categories={categories} />
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-sm border border-dashed border-milestone-line px-6 py-16 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-milestone-purple/10 text-milestone-purple">
              <TagIcon className="h-5 w-5" />
            </span>
            <p className="text-[14.5px] font-medium text-milestone-ink">
              No categories yet
            </p>
            <p className="max-w-sm text-[13.5px] text-milestone-ink-muted">
              Add a category before recording engagements against it.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
