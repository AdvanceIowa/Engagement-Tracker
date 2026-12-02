"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { CheckIcon, ChevronIcon } from "@/components/auth/icons";

type FilterSelectOption = {
  value: string;
  label: string;
};

export function FilterSelect({
  value,
  onChange,
  options,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  options: FilterSelectOption[];
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const selectedIndex = options.findIndex((option) => option.value === value);
  const selected = selectedIndex === -1 ? undefined : options[selectedIndex];
  const isDefault = options.length === 0 || options[0].value === value;

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const activeEl = listRef.current?.children[activeIndex] as HTMLElement | undefined;
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  function commit(option: FilterSelectOption) {
    onChange(option.value);
    setOpen(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (!open) {
      if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        setOpen(true);
        setActiveIndex(selectedIndex === -1 ? 0 : selectedIndex);
      }
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, options.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (options[activeIndex]) commit(options[activeIndex]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        onClick={() => {
          setOpen((prev) => !prev);
          setActiveIndex(selectedIndex === -1 ? 0 : selectedIndex);
        }}
        onKeyDown={handleKeyDown}
        className={[
          "flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[13px] font-medium transition-colors outline-none",
          isDefault
            ? "border-milestone-line bg-white text-milestone-ink-muted hover:border-milestone-purple/25 hover:text-milestone-ink"
            : "border-milestone-purple/25 bg-milestone-purple/8 text-milestone-purple hover:border-milestone-purple/40",
          "focus-visible:border-milestone-gold",
        ].join(" ")}
      >
        <span className="whitespace-nowrap">{selected?.label ?? label}</span>
        <ChevronIcon
          className={[
            "h-3.5 w-3.5 shrink-0 transition-transform",
            open ? "rotate-180" : "",
          ].join(" ")}
        />
      </button>

      {open ? (
        <ul
          ref={listRef}
          role="listbox"
          aria-label={label}
          className="combobox-panel absolute z-20 mt-2 max-h-64 w-max min-w-full max-w-[min(20rem,80vw)] overflow-y-auto rounded-lg border border-milestone-line/70 bg-white p-1.5 shadow-[0_18px_38px_-14px_rgba(24,15,43,0.28),0_4px_10px_-4px_rgba(24,15,43,0.12)] ring-1 ring-milestone-ink/5"
        >
          {options.map((option, index) => (
            <li key={option.value} role="option" aria-selected={option.value === value}>
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => commit(option)}
                onMouseEnter={() => setActiveIndex(index)}
                className={[
                  "flex w-full items-center justify-between gap-3 whitespace-nowrap rounded-md px-2.5 py-2 text-left text-[13.5px] transition-colors",
                  index === activeIndex ? "bg-milestone-purple/8" : "",
                  option.value === value ? "font-medium text-milestone-purple" : "text-milestone-ink",
                ].join(" ")}
              >
                <span>{option.label}</span>
                {option.value === value ? (
                  <CheckIcon className="h-3.5 w-3.5 shrink-0 text-milestone-purple" />
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
