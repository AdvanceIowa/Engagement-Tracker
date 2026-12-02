import { CalendarIcon } from "@/components/shell/icons";
import type { CategoryRecord } from "@/interfaces/category";
import { EngagementRecord } from "@/interfaces/engagement";
import { EngagementsTable } from "./EngagementsTable";

export function EngagementsDesignPanel({
  engagements,
  categories,
}: {
  engagements: EngagementRecord[];
  categories: CategoryRecord[];
}) {
  return (
    <div className="mt-8">
      {engagements.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-sm border border-dashed border-milestone-line px-6 py-16 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-milestone-purple/10 text-milestone-purple">
            <CalendarIcon className="h-5 w-5" />
          </span>
          <p className="text-[14.5px] font-medium text-milestone-ink">
            No engagements yet
          </p>
          <p className="max-w-sm text-[13.5px] text-milestone-ink-muted">
            Record the first engagement to start building this fiscal year&apos;s
            report.
          </p>
        </div>
      ) : (
        <EngagementsTable engagements={engagements} categories={categories} />
      )}
    </div>
  );
}
