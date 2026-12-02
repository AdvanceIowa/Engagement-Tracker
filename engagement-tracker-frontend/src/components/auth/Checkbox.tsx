import type { InputHTMLAttributes, ReactNode } from "react";

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: ReactNode;
};

export function Checkbox({ label, id, className, ...inputProps }: CheckboxProps) {
  return (
    <label
      htmlFor={id}
      className={["flex cursor-pointer items-start gap-2.5", className].join(" ")}
    >
      <span className="relative mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
        <input
          id={id}
          type="checkbox"
          className="peer absolute inset-0 h-full w-full cursor-pointer appearance-none rounded-[3px] border border-milestone-line bg-transparent transition-colors checked:border-milestone-purple checked:bg-milestone-purple focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-milestone-gold"
          {...inputProps}
        />
        <svg
          viewBox="0 0 12 12"
          fill="none"
          className="pointer-events-none relative h-2.5 w-2.5 scale-0 text-white transition-transform peer-checked:scale-100"
          aria-hidden="true"
        >
          <path
            d="M2 6.2 4.6 9 10 3"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="text-[13px] leading-snug text-milestone-ink-muted">{label}</span>
    </label>
  );
}
