import type { Metadata } from "next";
import { ReportsDesignPanel } from "@/components/reports/ReportsDesignPanel";

export const metadata: Metadata = {
  title: "Get report · Milestone",
  description: "Browse Advance Iowa's engagement reports by fiscal year.",
};

export default function ReportsPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-milestone-ink">
        Get report
      </h1>
      <p className="mt-2 max-w-xl text-[14.5px] leading-relaxed text-milestone-ink-muted">
        Choose a fiscal year and report. Preview your reporting templates and
        select Excel or PDF.
      </p>

      <ReportsDesignPanel />
    </div>
  );
}
