import type { Metadata } from "next";
import Link from "next/link";
import { getMe } from "@/lib/api/user";
import { getReportSummary, type ReportSummary } from "@/lib/api/report";
import { FiscalYearOverview } from "@/components/dashboard/FiscalYearOverview";
import { ArrowRightIcon, BuildingIcon, CalendarIcon, ContactIcon, UsersIcon } from "@/components/shell/icons";

export const metadata: Metadata = {
  title: "Dashboard · Milestone",
  description: "Milestone, Advance Iowa's engagement tracker.",
};

export default async function DashboardPage() {
  const user = await getMe();
  // A stats failure should never take the whole dashboard down.
  const summary: ReportSummary | null = await getReportSummary().catch(() => null);

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-milestone-ink">
        Welcome back, {user?.firstName}.
      </h1>
      <p className="mt-2 max-w-xl text-[14.5px] leading-relaxed text-milestone-ink-muted">
        Milestone replaces the fiscal-year spreadsheets — log and track Advance
        Iowa&apos;s engagement activity here as it happens.
      </p>

      {summary ? <FiscalYearOverview summary={summary} /> : null}

      <div className="mt-10 max-w-md">
        <p className="[font-family:var(--font-plex-mono)] text-[10.5px] font-medium uppercase tracking-[0.14em] text-milestone-ink-muted">
          Quick actions
        </p>
        <div className="mt-3 divide-y divide-milestone-line overflow-hidden rounded-sm border border-milestone-line bg-white">
          <Link
            href="/engagements/new"
            className="group flex items-center gap-3.5 px-4 py-4 transition-colors hover:bg-milestone-surface"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-milestone-purple/10 text-milestone-purple">
              <CalendarIcon className="h-[18px] w-[18px]" />
            </span>
            <span className="flex-1">
              <span className="block text-[14px] font-medium text-milestone-ink">
                Record an engagement
              </span>
              <span className="block text-[12.5px] text-milestone-ink-muted">
                Log a speaking, organizational, or business assistance
                engagement.
              </span>
            </span>
            <ArrowRightIcon className="h-4 w-4 shrink-0 text-milestone-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-milestone-purple" />
          </Link>

          <Link
            href="/organizations"
            className="group flex items-center gap-3.5 px-4 py-4 transition-colors hover:bg-milestone-surface"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-milestone-purple/10 text-milestone-purple">
              <BuildingIcon className="h-[18px] w-[18px]" />
            </span>
            <span className="flex-1">
              <span className="block text-[14px] font-medium text-milestone-ink">
                Organizations
              </span>
              <span className="block text-[12.5px] text-milestone-ink-muted">
                View and add organizations Advance Iowa engages with.
              </span>
            </span>
            <ArrowRightIcon className="h-4 w-4 shrink-0 text-milestone-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-milestone-purple" />
          </Link>

          <Link
            href="/contacts"
            className="group flex items-center gap-3.5 px-4 py-4 transition-colors hover:bg-milestone-surface"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-milestone-purple/10 text-milestone-purple">
              <ContactIcon className="h-[18px] w-[18px]" />
            </span>
            <span className="flex-1">
              <span className="block text-[14px] font-medium text-milestone-ink">
                Contacts
              </span>
              <span className="block text-[12.5px] text-milestone-ink-muted">
                View and add people at those organizations.
              </span>
            </span>
            <ArrowRightIcon className="h-4 w-4 shrink-0 text-milestone-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-milestone-purple" />
          </Link>

          {user?.role === "ADMIN" ? (
            <Link
              href="/users"
              className="group flex items-center gap-3.5 px-4 py-4 transition-colors hover:bg-milestone-surface"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-milestone-purple/10 text-milestone-purple">
                <UsersIcon className="h-[18px] w-[18px]" />
              </span>
              <span className="flex-1">
                <span className="block text-[14px] font-medium text-milestone-ink">
                  Manage users
                </span>
                <span className="block text-[12.5px] text-milestone-ink-muted">
                  View staff access and invite new accounts.
                </span>
              </span>
              <ArrowRightIcon className="h-4 w-4 shrink-0 text-milestone-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-milestone-purple" />
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}
