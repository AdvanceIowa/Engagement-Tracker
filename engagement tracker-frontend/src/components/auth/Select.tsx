import { RequiredMark } from "./RequiredMark";
import { type ReactNode, type SelectHTMLAttributes, forwardRef } from "react";

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
};

/** Ledger-row select: matches Field's underline treatment. */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, required, error, id, className, children, ...selectProps },
  ref,
) {
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="[font-family:var(--font-plex-mono)] block text-[10.5px] font-medium uppercase tracking-[0.14em] text-milestone-ink-muted"
      >
        {label}
        {required ? <RequiredMark /> : null}
      </label>
      <select
          aria-required={required || undefined}
        ref={ref}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId}
        className={[
          "mt-2 w-full border-0 border-b bg-transparent pb-2 text-[15px] text-milestone-ink outline-none transition-colors",
          "disabled:cursor-not-allowed disabled:text-milestone-ink-muted/60",
          error
            ? "border-milestone-danger"
            : "border-milestone-line focus:border-milestone-gold",
        ].join(" ")}
        {...selectProps}
      >
        {children}
      </select>
      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-[12.5px] text-milestone-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
});
