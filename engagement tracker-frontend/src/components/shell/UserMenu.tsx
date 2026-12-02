"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { logOut } from "@/lib/api/auth";
import type { UserRecord } from "@/interfaces/user";
import { ChevronDownIcon, LogoutIcon, UsersIcon } from "./icons";

function initials(user: UserRecord) {
  return `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase();
}

export function UserMenu({ user }: { user: UserRecord }) {
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handlePointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await logOut();
    } finally {
      window.location.replace("/login");
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2.5 rounded-sm px-2 py-1.5 text-left transition-colors hover:bg-milestone-surface"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-milestone-gold text-[12.5px] font-semibold text-milestone-purple-deep">
          {initials(user)}
        </span>
        <span className="hidden sm:flex sm:flex-col sm:leading-tight">
          <span className="text-[13.5px] font-medium text-milestone-ink">
            {user.firstName} {user.lastName}
          </span>
          <span className="[font-family:var(--font-plex-mono)] text-[10px] uppercase tracking-[0.12em] text-milestone-ink-muted">
            {user.role === "ADMIN" ? "Administrator" : "Staff"}
          </span>
        </span>
        <ChevronDownIcon
          className={`hidden h-3.5 w-3.5 text-milestone-ink-muted transition-transform sm:block ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-20 mt-2 w-56 rounded-sm border border-milestone-line bg-white py-1.5 shadow-[0_8px_24px_-8px_rgba(24,15,43,0.25)]"
        >
          <div className="border-b border-milestone-line px-3.5 py-2.5">
            <p className="text-[13.5px] font-medium text-milestone-ink">
              {user.firstName} {user.lastName}
            </p>
            <p className="mt-0.5 truncate text-[12.5px] text-milestone-ink-muted">
              {user.email}
            </p>
          </div>
          <Link
            href="/profile"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-[13.5px] font-medium text-milestone-ink transition-colors hover:bg-milestone-surface"
          >
            <UsersIcon className="h-4 w-4 text-milestone-ink-muted" />
            My profile
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={handleSignOut}
            disabled={signingOut}
            className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-[13.5px] font-medium text-milestone-ink transition-colors hover:bg-milestone-surface disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogoutIcon className="h-4 w-4 text-milestone-ink-muted" />
            {signingOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
