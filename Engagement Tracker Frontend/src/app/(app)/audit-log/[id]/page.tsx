import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getMe, getAllUsers } from "@/lib/api/user";
import { getAuditLog } from "@/lib/api/audit";
import { formatTimestamp, humanizeAction } from "@/components/audit/format";
import { ArrowLeftIcon } from "@/components/shell/icons";

export const metadata: Metadata = {
  title: "Audit entry · Milestone",
  description: "Details of a single audit log entry.",
};

function JsonBlock({ label, value }: { label: string; value: Record<string, unknown> }) {
  return (
    <div>
      <p className="[font-family:var(--font-plex-mono)] text-[10.5px] font-medium uppercase tracking-[0.14em] text-milestone-ink-muted">
        {label}
      </p>
      <pre className="mt-2 overflow-x-auto rounded-sm border border-milestone-line bg-milestone-surface px-4 py-3 text-[12.5px] leading-relaxed text-milestone-ink [font-family:var(--font-plex-mono)]">
        {JSON.stringify(value, null, 2)}
      </pre>
    </div>
  );
}

export default async function AuditLogEntryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getMe();
  if (user?.role !== "ADMIN") {
    redirect("/");
  }

  const { id } = await params;
  const [log, users] = await Promise.all([getAuditLog(id), getAllUsers()]);
  const actor = users.find((u) => u.id === log?.actorId);

  return (
    <div className="max-w-2xl">
      <Link
        href="/audit-log"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-milestone-ink-muted hover:text-milestone-purple"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        Audit log
      </Link>

      {log ? (
        <>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-milestone-ink">
            {humanizeAction(log.action)}
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
            {formatTimestamp(log.createdAt)} ·{" "}
            {actor ? `${actor.firstName} ${actor.lastName}` : log.actorId ? "Unknown user" : "System"}
          </p>

          <dl className="mt-6 grid grid-cols-1 gap-x-6 gap-y-3 rounded-sm border border-milestone-line bg-white p-4 text-[13.5px] sm:grid-cols-2">
            <div>
              <dt className="text-milestone-ink-muted">IP address</dt>
              <dd className="mt-0.5 text-milestone-ink">{log.ipAddress || "—"}</dd>
            </div>
            <div>
              <dt className="text-milestone-ink-muted">User agent</dt>
              <dd className="mt-0.5 truncate text-milestone-ink" title={log.userAgent}>
                {log.userAgent || "—"}
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-col gap-6">
            {log.before ? <JsonBlock label="Before" value={log.before} /> : null}
            {log.after ? <JsonBlock label="After" value={log.after} /> : null}
            {log.metadata ? <JsonBlock label="Metadata" value={log.metadata} /> : null}
          </div>
        </>
      ) : (
        <>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-milestone-ink">
            Entry not found
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-milestone-ink-muted">
            This audit entry may have been removed. Head back to the log to
            try again.
          </p>
        </>
      )}
    </div>
  );
}
