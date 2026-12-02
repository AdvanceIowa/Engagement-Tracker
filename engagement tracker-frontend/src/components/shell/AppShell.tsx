"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { UserRecord } from "@/interfaces/user";
import { Sidebar } from "./Sidebar";
import { UserMenu } from "./UserMenu";
import { CloseIcon, MenuIcon } from "./icons";

const DESKTOP_QUERY = "(min-width: 768px)";

function subscribeToDesktopQuery(callback: () => void) {
  const query = window.matchMedia(DESKTOP_QUERY);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function getIsDesktop() {
  return window.matchMedia(DESKTOP_QUERY).matches;
}

export function AppShell({
  user,
  children,
}: {
  user: UserRecord;
  children: ReactNode;
}) {
  const isDesktop = useSyncExternalStore(subscribeToDesktopQuery, getIsDesktop, () => true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();
  const [lastPathname, setLastPathname] = useState(pathname);

  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setDrawerOpen(false);
  }

  useEffect(() => {
    if (!drawerOpen) return;

    document.body.style.overflow = "hidden";
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setDrawerOpen(false);
    }
    document.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKey);
    };
  }, [drawerOpen]);

  function toggleNav() {
    if (isDesktop) {
      setSidebarOpen((v) => !v);
    } else {
      setDrawerOpen((v) => !v);
    }
  }

  const navOpen = isDesktop ? sidebarOpen : drawerOpen;

  return (
    <div className="min-h-screen w-full bg-milestone-surface">
      {/* Desktop sidebar: fixed with explicit inset values so its position never
          depends on flex "static position" resolution, which Safari handles
          inconsistently for out-of-flow children of flex items. */}
      <div
        aria-hidden={!sidebarOpen}
        className={[
          "fixed inset-y-0 left-0 z-20 hidden w-64 transition-transform duration-200 ease-out md:block",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
      >
        <Sidebar user={user} />
      </div>

      {drawerOpen ? (
        <div className="fixed inset-0 z-40 md:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-milestone-purple-deep/50"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Navigation"
            className="fixed inset-y-0 left-0 flex h-full w-72 max-w-[80vw] flex-col"
          >
            <Sidebar user={user} onNavigate={() => setDrawerOpen(false)} />
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation"
              className="absolute right-3 top-5 flex h-8 w-8 items-center justify-center rounded-sm text-white/70 hover:bg-white/10 hover:text-white"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      ) : null}

      <div
        className={[
          "flex min-h-screen flex-col transition-[padding-left] duration-200 ease-out",
          sidebarOpen ? "md:pl-64" : "md:pl-0",
        ].join(" ")}
      >
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-milestone-line bg-white/95 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={toggleNav}
            aria-label={navOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={navOpen}
            className="flex h-9 w-9 items-center justify-center rounded-sm text-milestone-ink-muted transition-colors hover:bg-milestone-surface"
          >
            <MenuIcon className="h-5 w-5" />
          </button>
          <span className="hidden text-[13.5px] font-medium text-milestone-ink-muted md:block">
            Advance Iowa · Milestone
          </span>
          <UserMenu user={user} />
        </header>

        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-10">
          <div className="mx-auto w-full max-w-5xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
