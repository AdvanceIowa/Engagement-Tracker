import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getMe } from "@/lib/api/user";
import { getAllAuditLogs } from "@/lib/api/audit";
import { getAllUsers } from "@/lib/api/user";
import { AuditLogsTable } from "@/components/audit/AuditLogsTable";
import { AuditIcon } from "@/components/shell/icons";

export const metadata: Metadata = {
  title: "Audit log · Milestone",
  description: "A record of who changed what in Milestone.",
};

export default async function AuditLogPage() {
  const user = await getMe();
  if (user?.role !== "ADMIN") {
    redirect("/");
  }

  const [logs, users] = await Promise.all([getAllAuditLogs(), getAllUsers()]);
  const actorNames = Object.fromEntries(
    users.map((u) => [u.id, `${u.firstName} ${u.lastName}`]),
  );

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-milestone-ink">
        Audit log
      </h1>
      <p className="mt-2 max-w-lg text-[14.5px] leading-relaxed text-milestone-ink-muted">
        A record of who changed what across Milestone, most recent first.
      </p>

      <div className="mt-8">
        {logs.length > 0 ? (
          <AuditLogsTable logs={logs} actorNames={actorNames} />
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-sm border border-dashed border-milestone-line px-6 py-16 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-milestone-purple/10 text-milestone-purple">
              <AuditIcon className="h-5 w-5" />
            </span>
            <p className="text-[14.5px] font-medium text-milestone-ink">
              Nothing recorded yet
            </p>
            <p className="max-w-sm text-[13.5px] text-milestone-ink-muted">
              Actions taken across Milestone will show up here as they
              happen.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
