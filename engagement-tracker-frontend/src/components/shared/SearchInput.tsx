"use client";

import { CloseIcon, SearchIcon } from "@/components/shell/icons";

export function SearchInput({
  value,
  onChange,
  placeholder = "Search…",
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={["relative min-w-[220px] flex-1 sm:max-w-xs", className].filter(Boolean).join(" ")}>
      <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-milestone-ink-muted" />
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full rounded-sm border border-milestone-line bg-white py-2 pl-9 pr-8 text-[13.5px] text-milestone-ink outline-none transition-colors placeholder:text-milestone-ink-muted/60 focus:border-milestone-gold"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-milestone-ink-muted transition-colors hover:text-milestone-ink"
        >
          <CloseIcon className="h-3.5 w-3.5" />
        </button>
      ) : null}
    </div>
  );
}
