import { cn } from "@/lib/utils";

const FADES = {
  none: undefined,
  top: "linear-gradient(to bottom, #000 0%, transparent 70%)",
  bottom: "linear-gradient(to top, #000 0%, transparent 70%)",
  radial: "radial-gradient(ellipse at center, #000 0%, transparent 72%)",
  edges: "radial-gradient(ellipse at center, transparent 0%, #000 85%)",
};

/**
 * Dot pattern background in the style of shadcn.io/background/dot-pattern.
 * Pure CSS (no canvas), so it renders on the server and costs nothing to run.
 * It fills its nearest positioned parent and ignores the pointer.
 */
export function DotPattern({
  className,
  color = "color-mix(in oklab, var(--navy) 22%, transparent)",
  gap = 22,
  size = 1.6,
  fade = "none",
  opacity = 1,
  style,
}) {
  const mask = FADES[fade];
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0", className)}
      style={{
        opacity,
        backgroundImage: `radial-gradient(circle at center, ${color} ${size}px, transparent ${size + 0.6}px)`,
        backgroundSize: `${gap}px ${gap}px`,
        backgroundPosition: `${gap / 2}px ${gap / 2}px`,
        maskImage: mask,
        WebkitMaskImage: mask,
        ...style,
      }}
    />
  );
}
