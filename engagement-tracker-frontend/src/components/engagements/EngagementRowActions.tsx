"use client";

import { useState } from "react";
import Link from "next/link";
import type { EngagementRecord } from "@/interfaces/engagement";
import { EngagementDetailsModal } from "./EngagementDetailsModal";

export function EngagementRowActions({ engagement }: { engagement: EngagementRecord }) {
  const [confirming, setConfirming] = useState(false);
  const [viewing, setViewing] = useState(false);
  const deactivated = Boolean(engagement.deletedAt);

  if (confirming) {
    return (
      <div className="flex flex-col items-end gap-1 text-right">
        <div className="flex items-center gap-2.5 text-[13px]">
          <span className="text-milestone-ink-muted">Deactivate?</span>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            className="font-medium text-milestone-danger underline decoration-milestone-danger/30 underline-offset-4 hover:decoration-milestone-danger disabled:cursor-not-allowed disabled:opacity-60"
          >
            Confirm
          </button>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            className="font-medium text-milestone-ink-muted hover:text-milestone-ink"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1 text-right">
      <div className="flex items-center gap-3 text-[13px]">
        <button
          type="button"
          onClick={() => setViewing(true)}
          className="font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold"
        >
          View
        </button>
        <Link
          href={`/engagements/${engagement.id}/edit`}
          className="font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold"
        >
          Edit
        </Link>
        {deactivated ? (
          <button
            type="button"
            onClick={() => undefined}
            className="font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold disabled:cursor-not-allowed disabled:opacity-60"
          >
            Reactivate
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="font-medium text-milestone-danger underline decoration-milestone-danger/20 underline-offset-4 hover:text-milestone-danger hover:decoration-milestone-danger/40"
          >
            Deactivate
          </button>
        )}
      </div>
      {viewing ? (
        <EngagementDetailsModal
          engagement={engagement}
          onClose={() => setViewing(false)}
        />
      ) : null}
    </div>
  );
}
