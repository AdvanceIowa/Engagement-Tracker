import Link from "next/link";
import type { ReportSummary } from "@/lib/api/report";

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-sm border border-milestone-line bg-white px-4 py-4">
      <p className="[font-family:var(--font-plex-mono)] text-[10.5px] font-medium uppercase tracking-[0.14em] text-milestone-ink-muted">{label}</p>
      <p className="mt-2 text-[28px] leading-none font-semibold tracking-tight text-milestone-purple">{value.toLocaleString("en-US")}</p>
    </div>
  );
}

function Bars({ title, items }: { title: string; items: { name: string; count: number }[] }) {
  const max = Math.max(1, ...items.map((i) => i.count));
  return (
    <div className="rounded-sm border border-milestone-line bg-white px-4 py-4">
      <h3 className="[font-family:var(--font-plex-mono)] text-[10.5px] font-medium uppercase tracking-[0.14em] text-milestone-ink-muted">{title}</h3>
      {items.length === 0 ? (
        <p className="mt-3 text-[13px] text-milestone-ink-muted">Nothing recorded yet.</p>
      ) : (
        <ul className="mt-3 space-y-2.5">
          {items.map((item) => (
            <li key={item.name}>
              <div className="flex items-baseline justify-between gap-3 text-[13px]">
                <span className="truncate text-milestone-ink">{item.name}</span>
                <span className="shrink-0 font-medium text-milestone-ink">{item.count}</span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-milestone-surface" aria-hidden="true">
                <div className="h-full rounded-full bg-milestone-purple" style={{ width: `${(item.count / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function FiscalYearOverview({ summary }: { summary: ReportSummary }) {
  const maxMonth = Math.max(1, ...summary.byMonth.map((m) => m.count));
  return (
    <section className="mt-10" aria-labelledby="fy-overview">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="fy-overview" className="[font-family:var(--font-plex-mono)] text-[10.5px] font-medium uppercase tracking-[0.14em] text-milestone-ink-muted">
          FY {summary.year} so far
        </h2>
        <Link href="/reports" className="text-[12.5px] font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold">
          Get report
        </Link>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <Stat label="Engagements" value={summary.totals.engagements} />
        <Stat label="Clients" value={summary.totals.clients} />
        <Stat label="People reached" value={summary.totals.peopleReached} />
      </div>

      <div className="mt-3 rounded-sm border border-milestone-line bg-white px-4 py-4">
        <h3 className="[font-family:var(--font-plex-mono)] text-[10.5px] font-medium uppercase tracking-[0.14em] text-milestone-ink-muted">Engagements by month</h3>
        <ol className="mt-4 flex h-28 items-end gap-1.5" aria-label="Engagements by month">
          {summary.byMonth.map((m) => (
            <li key={m.month} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <span className="text-[10.5px] text-milestone-ink-muted">{m.count || ""}</span>
              <div className="w-full rounded-t-xs bg-milestone-purple" style={{ height: `${Math.max((m.count / maxMonth) * 100, m.count ? 4 : 0)}%`, minHeight: m.count ? 3 : 0 }} />
              <span className="text-[10.5px] text-milestone-ink-muted">{m.month}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <Bars title="By category" items={summary.byCategory} />
        <Bars title="By program" items={summary.byProgram} />
      </div>

      <div className="mt-3 rounded-sm border border-milestone-line bg-white">
        <h3 className="px-4 pt-4 [font-family:var(--font-plex-mono)] text-[10.5px] font-medium uppercase tracking-[0.14em] text-milestone-ink-muted">Recent engagements</h3>
        {summary.recent.length === 0 ? (
          <p className="px-4 py-4 text-[13px] text-milestone-ink-muted">No completed engagements this fiscal year yet.</p>
        ) : (
          <ul className="mt-2 divide-y divide-milestone-line">
            {summary.recent.map((e) => (
              <li key={e.id}>
                <Link href="/engagements" className="flex items-center justify-between gap-3 px-4 py-3 text-[13.5px] transition-colors hover:bg-milestone-surface">
                  <span className="min-w-0 truncate text-milestone-ink">
                    {e.organization ?? e.category}
                    {e.organization ? <span className="text-milestone-ink-muted"> · {e.category}</span> : null}
                  </span>
                  <time dateTime={e.date} className="shrink-0 text-[12.5px] text-milestone-ink-muted">
                    {new Date(e.date).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
