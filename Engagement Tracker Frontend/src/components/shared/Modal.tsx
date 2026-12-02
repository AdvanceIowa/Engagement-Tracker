"use client";

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { CloseIcon } from "@/components/shell/icons";

function subscribeNoop() {
  return () => {};
}

/** Tracks nested open Modals so Escape and the scroll lock only affect the topmost one. */
const openModals: (() => void)[] = [];

/** document.body only exists once the client has taken over — false during SSR, true after hydration. */
function useMounted() {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}

/** Mount/unmount this component to control visibility — it always renders itself when present in the tree. */
export function Modal({
  onClose,
  title,
  children,
  size = "md",
}: {
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: "md" | "lg";
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const mounted = useMounted();

  useEffect(() => {
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    openModals.push(onClose);
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape" && openModals[openModals.length - 1] === onClose) {
        onClose();
      }
    }
    document.addEventListener("keydown", handleKey);
    return () => {
      const index = openModals.lastIndexOf(onClose);
      if (index !== -1) openModals.splice(index, 1);
      if (openModals.length === 0) document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKey);
    };
  }, [onClose]);

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="modal-overlay absolute inset-0 bg-milestone-purple-deep/50"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={[
          "modal-panel relative flex max-h-[85vh] w-full flex-col overflow-hidden rounded-sm bg-white shadow-xl outline-none",
          size === "lg" ? "max-w-4xl" : "max-w-lg",
        ].join(" ")}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-milestone-line px-5 py-4">
          <h2 className="text-[15px] font-semibold text-milestone-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-sm text-milestone-ink-muted transition-colors hover:bg-milestone-surface hover:text-milestone-ink"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
