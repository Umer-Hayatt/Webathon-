import { useId } from "react";
import { cn } from "@/lib/utils";

const FADES = {
  none: undefined,
  top: "linear-gradient(to bottom, #000 0%, transparent 75%)",
  bottom: "linear-gradient(to top, #000 0%, transparent 75%)",
  radial: "radial-gradient(ellipse at center, #000 0%, transparent 72%)",
};

// small deterministic PRNG so the highlighted squares match on server and client
function rand(seed) {
  let t = seed + 0x6d2b79f5;
  return () => {
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Grid pattern background in the style of shadcn.io/background/grid-pattern:
 * hairline grid lines plus a few softly pulsing highlighted squares.
 * SVG only, no canvas. Fills its nearest positioned parent.
 */
export function GridPattern({
  className,
  size = 44,
  color = "color-mix(in oklab, var(--navy) 10%, transparent)",
  accentColor = "color-mix(in oklab, var(--teal) 16%, transparent)",
  squares = 8,
  cols = 32,
  rows = 18,
  seed = 7,
  dashed = false,
  fade = "none",
}) {
  const id = useId().replace(/:/g, "");
  const r = rand(seed);
  const cells = Array.from({ length: squares }, (_, i) => ({
    x: Math.floor(r() * cols),
    y: Math.floor(r() * rows),
    delay: (i * 0.9) % 6,
  }));
  const mask = FADES[fade];
  return (
    <svg
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}
      style={{ maskImage: mask, WebkitMaskImage: mask }}
    >
      <defs>
        <pattern id={`grid-${id}`} width={size} height={size} patternUnits="userSpaceOnUse" x="-1" y="-1">
          <path d={`M.5 ${size}V.5H${size}`} fill="none" stroke={color} strokeDasharray={dashed ? "4 3" : undefined} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#grid-${id})`} />
      {cells.map((c, i) => (
        <rect
          key={i}
          x={c.x * size}
          y={c.y * size}
          width={size - 1}
          height={size - 1}
          fill={accentColor}
          className="grid-square"
          style={{ animationDelay: `${c.delay}s` }}
        />
      ))}
    </svg>
  );
}
