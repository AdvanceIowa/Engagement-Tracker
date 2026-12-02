type MilestoneMarkProps = {
  className?: string;
};

/** Drawn marker-pin glyph: the wordmark icon and the map's engagement points share this shape. */
export function MilestoneMark({ className }: MilestoneMarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 2.5c-3.59 0-6.5 2.84-6.5 6.35 0 4.77 5.62 11.4 6.13 11.98a.5.5 0 0 0 .74 0c.51-.58 6.13-7.21 6.13-11.98 0-3.51-2.91-6.35-6.5-6.35Z"
        fill="currentColor"
      />
      <circle cx="12" cy="8.85" r="2.35" fill="var(--milestone-purple)" />
    </svg>
  );
}
