import type { ButtonHTMLAttributes } from "react";
import { SpinnerIcon } from "./icons";

type SubmitButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean;
};

export function SubmitButton({
  loading = false,
  disabled,
  children,
  className,
  ...buttonProps
}: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={disabled || loading}
      className={[
        "inline-flex h-11 w-full items-center justify-center gap-2 rounded-sm bg-milestone-gold text-[14px] font-semibold text-milestone-purple-deep transition-colors hover:bg-milestone-gold-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milestone-purple disabled:cursor-not-allowed disabled:bg-milestone-line disabled:text-milestone-ink-muted",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...buttonProps}
    >
      {loading ? (
        <SpinnerIcon className="h-4 w-4 animate-spin" />
      ) : null}
      {children}
    </button>
  );
}
