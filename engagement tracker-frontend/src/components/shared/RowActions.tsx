"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";

type RowActionsProps = {
  param: { id: string; deletedAt?: string | null; isActive?: boolean };
  editLink: string;
  deactivate: (id: string) => Promise<unknown>;
  restore: (id: string) => Promise<unknown>;
  disableDeactivate?: boolean;
  disableDeactivateMessage?: string;
};

export function RowActions({
  param,
  editLink,
  deactivate,
  restore,
  disableDeactivate,
  disableDeactivateMessage,
}: RowActionsProps) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | undefined>();
  
  async function handleRestore() {
    setPending(true);
    setError(undefined);
    try {
      await restore(param.id);
      router.refresh();
      setPending(false);
    } catch (err) {
      setError(extractMessage(err));
      setPending(false);
    }
  }

  async function handleDeactivate() {
    setPending(true);
    setError(undefined);
    try {
      await deactivate(param.id);
      router.refresh();
      setPending(false);
      setConfirming(false);
    } catch (err) {
      setError(extractMessage(err));
      setPending(false);
      setConfirming(false);
    }
  }

  if (confirming) {
    return (
      <div className="flex flex-col items-end gap-1 text-right">
        <div className="flex items-center gap-2.5 text-[13px]">
          <span className="text-milestone-ink-muted">Deactivate?</span>
          <button
            type="button"
            onClick={handleDeactivate}
            disabled={pending}
            className="font-medium text-milestone-danger underline decoration-milestone-danger/30 underline-offset-4 hover:decoration-milestone-danger disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Deactivating…" : "Confirm"}
          </button>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            disabled={pending}
            className="font-medium text-milestone-ink-muted hover:text-milestone-ink"
          >
            Cancel
          </button>
        </div>
        {error ? <p className="text-[12px] text-milestone-danger">{error}</p> : null}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1 text-right">
      <div className="flex items-center gap-3 text-[13px]">
        <Link
          href={editLink}
          className="font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold"
        >
          Edit
        </Link>
        {Boolean(param.deletedAt) || param.isActive === false ? (
          <button
            type="button"
            onClick={handleRestore}
            disabled={pending}
            className="font-medium text-milestone-purple underline decoration-milestone-line underline-offset-4 hover:decoration-milestone-gold disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Reactivating…" : "Reactivate"}
          </button>
        ) : disableDeactivate ? (
          <span
            title={disableDeactivateMessage}
            className="cursor-not-allowed text-milestone-ink-muted/50"
          >
            Deactivate
          </span>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="font-medium text-milestone-danger/80 underline decoration-milestone-danger/20 underline-offset-4 hover:text-milestone-danger hover:decoration-milestone-danger/40"
          >
            Deactivate
          </button>
        )}
      </div>
      {error ? <p className="text-[12px] text-milestone-danger">{error}</p> : null}
    </div>
  );
}

function extractMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? "Something went wrong. Please try again.";
  }
  return "Something went wrong. Please try again.";
}
