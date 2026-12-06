/**
 * Global Smile mark: a globe whose lower meridian becomes a smile.
 * Paths use pathLength=1 so timelines can draw them (stroke-dashoffset 1 → 0).
 */
export function LogoMark({ size = 30, className = '', ...rest }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      {...rest}
    >
      <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="1.4" pathLength="1" data-draw />
      <path
        d="M16 2c-4.2 3.8-6.3 8.5-6.3 14s2.1 10.2 6.3 14"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="1.1"
        pathLength="1"
        data-draw
      />
      <path d="M2.6 12.2h26.8" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.1" pathLength="1" data-draw />
      <path
        d="M9.2 18.6c1.7 2.6 4.1 3.9 6.8 3.9s5.1-1.3 6.8-3.9"
        stroke="var(--champagne)"
        strokeWidth="1.8"
        strokeLinecap="round"
        pathLength="1"
        data-draw
      />
    </svg>
  );
}

export default function Logo({ className = '' }) {
  return (
    <span className={className} style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <LogoMark size={30} />
      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 19, letterSpacing: '-0.03em', lineHeight: 1, whiteSpace: 'nowrap' }}>
        Global Smile
      </span>
    </span>
  );
}
