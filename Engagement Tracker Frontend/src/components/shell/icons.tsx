type IconProps = {
  className?: string;
};

/** Matches the stroke recipe of components/auth/icons.tsx: 20x20 viewBox, 1.5 stroke, round caps. */

export function GridIcon({ className }: IconProps) {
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
      <rect x="2.5" y="2.5" width="6" height="6" rx="1" />
      <rect x="11.5" y="2.5" width="6" height="6" rx="1" />
      <rect x="2.5" y="11.5" width="6" height="6" rx="1" />
      <rect x="11.5" y="11.5" width="6" height="6" rx="1" />
    </svg>
  );
}

export function BuildingIcon({ className }: IconProps) {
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
      <rect x="4" y="2.5" width="9" height="15" rx="1" />
      <path d="M13 7.5h2.25A1.25 1.25 0 0 1 16.5 8.75v7.5a.75.75 0 0 1-.75.75H13" />
      <path d="M6.75 5.5h.01M9.5 5.5h.01M6.75 8.5h.01M9.5 8.5h.01M6.75 11.5h.01M9.5 11.5h.01" />
      <path d="M7 17.5v-3h2v3" />
    </svg>
  );
}

export function FlagIcon({ className }: IconProps) {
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
      <path d="M5 17.5V3" />
      <path d="M5 4h9l-2.25 3.25L14 10.5H5" />
    </svg>
  );
}

export function CalendarIcon({ className }: IconProps) {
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
      <rect x="2.5" y="4" width="15" height="13.5" rx="1.5" />
      <path d="M2.5 8h15" />
      <path d="M6.25 2.5v3M13.75 2.5v3" />
    </svg>
  );
}

export function AuditIcon({ className }: IconProps) {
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
      <path d="M5.5 2.5h6l3 3v11.25a.75.75 0 0 1-.75.75h-8.5a.75.75 0 0 1-.75-.75V3.25a.75.75 0 0 1 .75-.75Z" />
      <path d="M11.5 2.5v3h3" />
      <path d="M7 10.5h6M7 13.25h6M7 7.75h2.5" />
    </svg>
  );
}

export function ReportIcon({ className }: IconProps) {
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
      <path d="M5 2.5h6.5l4 4v10a1 1 0 0 1-1 1h-10a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1Z" />
      <path d="M11.5 2.5v4h4M7 13v1.5M10 10.5v4M13 9v5.5" />
    </svg>
  );
}

export function ContactIcon({ className }: IconProps) {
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
      <rect x="2.5" y="3.5" width="15" height="13" rx="1.5" />
      <circle cx="7.75" cy="8.4" r="1.9" />
      <path d="M4.75 13.4c0-1.7 1.35-2.85 3-2.85s3 1.15 3 2.85" />
      <path d="M12.25 7.5h2.5M12.25 10h2.5" />
    </svg>
  );
}

export function UsersIcon({ className }: IconProps) {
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
      <circle cx="7.25" cy="6.5" r="2.75" />
      <path d="M2 16c0-2.9 2.35-5 5.25-5S12.5 13.1 12.5 16" />
      <path d="M13.25 4.9c1.35.4 2.25 1.55 2.25 3 0 1.3-.75 2.35-1.85 2.85" />
      <path d="M14 11.4c1.9.55 3 2 3 4.1" />
    </svg>
  );
}

export function MenuIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 5.5h14" />
      <path d="M3 10h14" />
      <path d="M3 14.5h14" />
    </svg>
  );
}

export function CloseIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4.5 4.5l11 11" />
      <path d="M15.5 4.5l-11 11" />
    </svg>
  );
}

export function LogoutIcon({ className }: IconProps) {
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
      <path d="M7.75 17H4.75A1.25 1.25 0 0 1 3.5 15.75V4.25A1.25 1.25 0 0 1 4.75 3h3" />
      <path d="M13 14l4-4-4-4" />
      <path d="M17 10H7.5" />
    </svg>
  );
}

export function ChevronDownIcon({ className }: IconProps) {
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
      <path d="M5 7.5l5 5 5-5" />
    </svg>
  );
}

export function ArrowRightIcon({ className }: IconProps) {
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
      <path d="M4 10h12" />
      <path d="M11 5l5 5-5 5" />
    </svg>
  );
}

export function ArrowLeftIcon({ className }: IconProps) {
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
      <path d="M16 10H4" />
      <path d="M9 5l-5 5 5 5" />
    </svg>
  );
}

export function PlusIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M10 4v12" />
      <path d="M4 10h12" />
    </svg>
  );
}

export function PaperclipIcon({ className }: IconProps) {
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
      <path d="M13.75 6.75l-6 6a2.25 2.25 0 1 0 3.18 3.18l6.03-6.03a4 4 0 0 0-5.66-5.66l-6.08 6.08a5.75 5.75 0 0 0 8.13 8.13" />
    </svg>
  );
}

export function SearchIcon({ className }: IconProps) {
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
      <circle cx="8.75" cy="8.75" r="5.25" />
      <path d="M17 17l-3.9-3.9" />
    </svg>
  );
}

export function TagIcon({ className }: IconProps) {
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
      <path d="M10.5 2.5h4.75A1.25 1.25 0 0 1 16.5 3.75V8.5a1 1 0 0 1-.3.7l-6.5 6.5a1 1 0 0 1-1.4 0L3.3 10.7a1 1 0 0 1 0-1.4l6.5-6.5a1 1 0 0 1 .7-.3Z" />
      <path d="M12.75 6.5h.01" />
    </svg>
  );
}

export function GraduationCapIcon({ className }: IconProps) {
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
      <path d="M2.5 7.5 10 4l7.5 3.5-7.5 3.5-7.5-3.5Z" />
      <path d="M5.5 9v3.5c0 1.1 2 2 4.5 2s4.5-.9 4.5-2V9" />
      <path d="M17.5 7.5v4.25" />
    </svg>
  );
}

export function LifeBuoyIcon({ className }: IconProps) {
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
      <circle cx="10" cy="10" r="7.25" />
      <circle cx="10" cy="10" r="3" />
      <path d="M4.9 4.9l2.9 2.9M15.1 4.9l-2.9 2.9M4.9 15.1l2.9-2.9M15.1 15.1l-2.9-2.9" />
    </svg>
  );
}
