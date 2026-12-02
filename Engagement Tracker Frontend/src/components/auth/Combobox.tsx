"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { CheckIcon, ChevronIcon } from "@/components/auth/icons";
import { RequiredMark } from "@/components/auth/RequiredMark";

export type ComboboxOption = {
  value: string;
  label: string;
};

function normalize(text: string) {
  return text.trim().toLowerCase();
}

function highlightMatch(label: string, query: string) {
  const q = normalize(query);
  if (!q) return label;
  const index = label.toLowerCase().indexOf(q);
  if (index === -1) return label;
  return (
    <>
      {label.slice(0, index)}
      <mark className="rounded-[2px] bg-milestone-gold/30 text-inherit">
        {label.slice(index, index + q.length)}
      </mark>
      {label.slice(index + q.length)}
    </>
  );
}

function useOutsideClose(ref: RefObject<HTMLElement | null>, open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [open, ref, onClose]);
}

function useScrollActiveIntoView(listRef: RefObject<HTMLUListElement | null>, activeIndex: number, open: boolean) {
  useEffect(() => {
    if (!open) return;
    const activeEl = listRef.current?.children[activeIndex] as HTMLElement | undefined;
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open, listRef]);
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 5l10 10M15 5 5 15" />
    </svg>
  );
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="8.75" cy="8.75" r="5.75" />
      <path d="M17 17l-3.9-3.9" />
    </svg>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <li className="flex flex-col items-center gap-1.5 px-3 py-6 text-center">
      <SearchIcon className="h-4 w-4 text-milestone-ink-muted/50" />
      <span className="text-[12.5px] italic text-milestone-ink-muted">{text}</span>
    </li>
  );
}

type ComboboxProps = {
  id: string;
  name?: string;
  label: string;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
  options: ComboboxOption[];
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  clearable?: boolean;
  emptyText?: string;
  className?: string;
};

/** Typeable, filterable single-select: matches Field/Select's underline treatment. */
export function Combobox({
  id,
  name,
  label,
  required,
  value,
  onChange,
  options,
  placeholder = "Select…",
  error,
  disabled,
  clearable = false,
  emptyText = "No options available.",
  className,
}: ComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const errorId = error ? `${id}-error` : undefined;
  const listboxId = `${id}-listbox`;

  const selected = options.find((option) => option.value === value);

  const filtered = useMemo(() => {
    const q = normalize(query);
    if (!open || !q) return options;
    return options.filter((option) => normalize(option.label).includes(q));
  }, [options, query, open]);

  useOutsideClose(containerRef, open, () => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  });
  useScrollActiveIntoView(listRef, activeIndex, open);

  function commit(option: ComboboxOption | undefined) {
    onChange(option ? option.value : "");
    setQuery("");
    setOpen(false);
    setActiveIndex(0);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!open) {
      if (event.key === "ArrowDown" || event.key === "Enter") {
        event.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (filtered[activeIndex]) commit(filtered[activeIndex]);
    } else if (event.key === "Escape") {
      setOpen(false);
      setQuery("");
      setActiveIndex(0);
    }
  }

  const displayValue = open ? query : (selected?.label ?? "");

  return (
    <div ref={containerRef} className={["relative", className].filter(Boolean).join(" ")}>
      <label
        htmlFor={id}
        className="[font-family:var(--font-plex-mono)] block text-[10.5px] font-medium uppercase tracking-[0.14em] text-milestone-ink-muted"
      >
        {label}
        {required ? <RequiredMark /> : null}
      </label>
      <div className="mt-2 flex items-end gap-1.5">
        <input
          id={id}
          name={name}
          role="combobox"
          aria-required={required || undefined}
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-invalid={Boolean(error)}
          aria-describedby={errorId}
          autoComplete="off"
          disabled={disabled}
          placeholder={placeholder}
          value={displayValue}
          onFocus={() => {
            setOpen(true);
            setQuery("");
            setActiveIndex(0);
          }}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setActiveIndex(0);
          }}
          onKeyDown={handleKeyDown}
          className={[
            "peer w-full flex-1 border-0 border-b bg-transparent pb-2 text-[15px] text-milestone-ink outline-none transition-colors placeholder:text-milestone-ink-muted/50",
            "disabled:cursor-not-allowed disabled:text-milestone-ink-muted/60",
            error ? "border-milestone-danger" : "border-milestone-line focus:border-milestone-gold",
          ].join(" ")}
        />
        {clearable && selected && !disabled ? (
          <button
            type="button"
            tabIndex={-1}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => commit(undefined)}
            className="mb-2 flex h-4 w-4 shrink-0 items-center justify-center text-milestone-ink-muted transition-colors hover:text-milestone-ink"
            aria-label={`Clear ${label}`}
          >
            <XIcon className="h-3 w-3" />
          </button>
        ) : null}
        <ChevronIcon
          className={[
            "mb-2 h-3.5 w-3.5 shrink-0 text-milestone-ink-muted transition-transform",
            open ? "rotate-180" : "",
          ].join(" ")}
        />
      </div>
      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-[12.5px] text-milestone-danger">
          {error}
        </p>
      ) : null}

      {open && !disabled ? (
        <ul
          ref={listRef}
          id={listboxId}
          role="listbox"
          className="combobox-panel absolute z-20 mt-2 max-h-64 w-full overflow-y-auto rounded-lg border border-milestone-line/70 bg-white p-1.5 shadow-[0_18px_38px_-14px_rgba(24,15,43,0.28),0_4px_10px_-4px_rgba(24,15,43,0.12)] ring-1 ring-milestone-ink/5"
        >
          {filtered.length === 0 ? (
            <EmptyState text={query ? `No matches for “${query}”` : emptyText} />
          ) : (
            filtered.map((option, index) => (
              <li key={option.value} role="option" aria-selected={option.value === value}>
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => commit(option)}
                  onMouseEnter={() => setActiveIndex(index)}
                  className={[
                    "flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-[13.5px] transition-colors",
                    index === activeIndex ? "bg-milestone-purple/8" : "",
                    option.value === value ? "font-medium text-milestone-purple" : "text-milestone-ink",
                  ].join(" ")}
                >
                  <span>{highlightMatch(option.label, query)}</span>
                  {option.value === value ? (
                    <CheckIcon className="h-3.5 w-3.5 shrink-0 text-milestone-purple" />
                  ) : null}
                </button>
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  );
}

type MultiComboboxProps = {
  id: string;
  label: string;
  required?: boolean;
  values: string[];
  onChange: (values: string[]) => void;
  options: ComboboxOption[];
  placeholder?: string;
  error?: string;
  emptyText?: string;
  className?: string;
};

/** Typeable, filterable multi-select: selections persist as chips while the list stays open. */
export function MultiCombobox({
  id,
  label,
  required,
  values,
  onChange,
  options,
  placeholder = "Search…",
  error,
  emptyText = "No options available.",
  className,
}: MultiComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const errorId = error ? `${id}-error` : undefined;
  const listboxId = `${id}-listbox`;

  const selectedOptions = values
    .map((v) => options.find((option) => option.value === v))
    .filter((option): option is ComboboxOption => Boolean(option));

  const filtered = useMemo(() => {
    const q = normalize(query);
    if (!q) return options;
    return options.filter((option) => normalize(option.label).includes(q));
  }, [options, query]);

  useOutsideClose(containerRef, open, () => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  });
  useScrollActiveIntoView(listRef, activeIndex, open);

  function toggle(optionValue: string) {
    onChange(
      values.includes(optionValue)
        ? values.filter((v) => v !== optionValue)
        : [...values, optionValue],
    );
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && query === "" && values.length > 0) {
      onChange(values.slice(0, -1));
      return;
    }
    if (!open) {
      if (event.key === "ArrowDown" || event.key === "Enter") {
        event.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (filtered[activeIndex]) toggle(filtered[activeIndex].value);
    } else if (event.key === "Escape") {
      setOpen(false);
      setQuery("");
      setActiveIndex(0);
    }
  }

  return (
    <div ref={containerRef} className={["relative", className].filter(Boolean).join(" ")}>
      <span className="[font-family:var(--font-plex-mono)] block text-[10.5px] font-medium uppercase tracking-[0.14em] text-milestone-ink-muted">
        {label}
        {required ? <RequiredMark /> : null}
      </span>
      <div
        className={[
          "mt-2 flex min-h-10 w-full flex-wrap items-center gap-1.5 border-0 border-b bg-transparent pb-2 transition-colors",
          error ? "border-milestone-danger" : open ? "border-milestone-gold" : "border-milestone-line",
        ].join(" ")}
        onClick={() => inputRef.current?.focus()}
      >
        {selectedOptions.map((option) => (
          <span
            key={option.value}
            className="chip-pop flex items-center gap-1 rounded-full border border-milestone-purple/15 bg-milestone-purple/8 py-1 pl-3 pr-1.5 text-[12.5px] font-medium text-milestone-purple shadow-[0_1px_2px_rgba(24,15,43,0.06)]"
          >
            {option.label}
            <button
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={(event) => {
                event.stopPropagation();
                toggle(option.value);
              }}
              className="flex h-4 w-4 items-center justify-center rounded-full text-milestone-purple/70 transition-colors hover:bg-milestone-purple/20 hover:text-milestone-purple"
              aria-label={`Remove ${option.label}`}
            >
              <XIcon className="h-2.5 w-2.5" />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          id={id}
          role="combobox"
          aria-required={required || undefined}
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-invalid={Boolean(error)}
          aria-describedby={errorId}
          autoComplete="off"
          placeholder={selectedOptions.length === 0 ? placeholder : ""}
          value={query}
          onFocus={() => {
            setOpen(true);
            setActiveIndex(0);
          }}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setActiveIndex(0);
          }}
          onKeyDown={handleKeyDown}
          className="min-w-24 flex-1 border-0 bg-transparent text-[15px] text-milestone-ink outline-none placeholder:text-milestone-ink-muted/50"
        />
      </div>
      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-[12.5px] text-milestone-danger">
          {error}
        </p>
      ) : null}

      {open ? (
        <ul
          ref={listRef}
          id={listboxId}
          role="listbox"
          aria-multiselectable="true"
          className="combobox-panel absolute z-20 mt-2 max-h-64 w-full overflow-y-auto rounded-lg border border-milestone-line/70 bg-white p-1.5 shadow-[0_18px_38px_-14px_rgba(24,15,43,0.28),0_4px_10px_-4px_rgba(24,15,43,0.12)] ring-1 ring-milestone-ink/5"
        >
          {filtered.length === 0 ? (
            <EmptyState text={query ? `No matches for “${query}”` : emptyText} />
          ) : (
            filtered.map((option, index) => {
              const checked = values.includes(option.value);
              return (
                <li key={option.value} role="option" aria-selected={checked}>
                  <button
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => toggle(option.value)}
                    onMouseEnter={() => setActiveIndex(index)}
                    className={[
                      "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13.5px] transition-colors",
                      index === activeIndex ? "bg-milestone-purple/8" : "",
                    ].join(" ")}
                  >
                    <span
                      className={[
                        "flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border transition-colors",
                        checked
                          ? "border-milestone-purple bg-milestone-purple text-white"
                          : "border-milestone-line text-transparent",
                      ].join(" ")}
                    >
                      <CheckIcon className="h-2.5 w-2.5" />
                    </span>
                    <span className={checked ? "font-medium text-milestone-purple" : "text-milestone-ink"}>
                      {highlightMatch(option.label, query)}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      ) : null}
    </div>
  );
}
