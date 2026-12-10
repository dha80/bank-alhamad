/**
 * Bank Alhamad mark: an eight-point star (two overlapping squares) with a ringed centre.
 * Colours come from --logo-fill / --logo-inner so dark surfaces can flip it to beige.
 */
export function Logo({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-label="بنك الحمد" role="img">
      <g fill="var(--logo-fill, var(--brand))">
        <rect x="4.2" y="4.2" width="15.6" height="15.6" rx="1" />
        <rect x="4.2" y="4.2" width="15.6" height="15.6" rx="1" transform="rotate(45 12 12)" />
      </g>
      <circle cx="12" cy="12" r="4.6" fill="var(--logo-inner, var(--beige))" />
      <circle cx="12" cy="12" r="2.6" fill="var(--logo-fill, var(--brand))" />
    </svg>
  );
}
