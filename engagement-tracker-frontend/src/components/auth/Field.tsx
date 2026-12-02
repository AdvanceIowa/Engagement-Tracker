import { RequiredMark } from "./RequiredMark";
import { type InputHTMLAttributes, type ReactNode, forwardRef } from "react";

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  required?: boolean;
  error?: string;
  rightAdornment?: ReactNode;
};

/** Ledger-row input: an underline rule rather than a boxed field, in keeping with the panel's record-book register. */
export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, required, error, rightAdornment, id, className, ...inputProps },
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
      <div className="mt-2 flex items-end gap-2">
        <input
          aria-required={required || undefined}
          ref={ref}
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId}
          className={[
            "peer w-full flex-1 border-0 border-b bg-transparent pb-2 text-[15px] text-milestone-ink outline-none transition-colors placeholder:text-milestone-ink-muted/50",
            "disabled:cursor-not-allowed disabled:text-milestone-ink-muted/60",
            error
              ? "border-milestone-danger"
              : "border-milestone-line focus:border-milestone-gold",
          ].join(" ")}
          {...inputProps}
        />
        {rightAdornment}
      </div>
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 text-[12.5px] text-milestone-danger"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
});
