import { RequiredMark } from "./RequiredMark";
import { type TextareaHTMLAttributes, forwardRef } from "react";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  required?: boolean;
  error?: string;
};

/** Ledger-row textarea: matches Field's underline treatment for multi-line content. */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, required, error, id, className, rows = 4, ...textareaProps },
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
      <textarea
          aria-required={required || undefined}
        ref={ref}
        id={id}
        rows={rows}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId}
        className={[
          "mt-2 w-full resize-y border-0 border-b bg-transparent pb-2 text-[15px] text-milestone-ink outline-none transition-colors placeholder:text-milestone-ink-muted/50",
          "disabled:cursor-not-allowed disabled:text-milestone-ink-muted/60",
          error
            ? "border-milestone-danger"
            : "border-milestone-line focus:border-milestone-gold",
        ].join(" ")}
        {...textareaProps}
      />
      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-[12.5px] text-milestone-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
});
