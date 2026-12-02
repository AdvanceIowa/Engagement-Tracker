import type { Metadata } from "next";
import Link from "next/link";
import { getCategory } from "@/lib/api/category";
import { CategoryForm } from "@/components/categories/CategoryForm";
import { ArrowLeftIcon } from "@/components/shell/icons";

export const metadata: Metadata = {
  title: "Edit category · Milestone",
  description: "Update an engagement category.",
};

export default async function EditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const category = await getCategory(id);

  return (
    <div className="max-w-xl">
      <Link
        href="/categories"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-milestone-ink-muted hover:text-milestone-purple"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        All categories
      </Link>

      {category ? (
        <>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-milestone-ink">
            Edit {category.name}
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
            Changes take effect immediately.
          </p>

          <div className="mt-8">
            <CategoryForm category={category} />
          </div>
        </>
      ) : (
        <>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-milestone-ink">
            Category not found
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
            This category may have been removed. Head back to the list to try
            again.
          </p>
        </>
      )}
    </div>
  );
}
