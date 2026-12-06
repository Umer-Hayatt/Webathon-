import { DotPattern } from "@/components/backgrounds/dot-pattern";
import { CareIllustration } from "./CareIllustration";

/**
 * The panel beside the Log in / Create account forms: a light, airy card
 * with a flat animated illustration (no photos), in the style of the
 * healthcare login references.
 */
export function AuthShowcase() {
  return (
    <div
      className="relative isolate grid h-full min-h-[560px] place-items-center overflow-hidden rounded-[32px] border border-navy/10"
      style={{ background: "linear-gradient(160deg, #e6f0ee 0%, var(--warm-white) 55%, color-mix(in oklab, var(--champagne-soft) 55%, var(--warm-white)) 100%)" }}
    >
      <DotPattern fade="radial" gap={22} size={1.3} color="color-mix(in oklab, var(--teal) 30%, transparent)" />
      <CareIllustration className="relative w-[min(94%,700px)]" />
    </div>
  );
}
