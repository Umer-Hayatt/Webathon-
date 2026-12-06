import { DotPattern } from "@/components/backgrounds/dot-pattern";
import { cn } from "@/lib/utils";
import { CareIllustration } from "./CareIllustration";
import { JourneyIllustration } from "./JourneyIllustration";

const ART = { care: CareIllustration, journey: JourneyIllustration };

/**
 * A light, airy card holding a flat animated illustration (no photos).
 * `art="care"` (dentist welcoming a travelling patient) sits beside the
 * Log in / Create account forms; `art="journey"` (patient checking costs and
 * the treatment timeline) is the home page hero.
 */
export function AuthShowcase({ art = "care", className }) {
  const Art = ART[art] || CareIllustration;
  return (
    <div
      className={cn("relative isolate grid h-full min-h-[560px] place-items-center overflow-hidden rounded-[32px] border border-navy/10", className)}
      style={{ background: "linear-gradient(160deg, #e6f0ee 0%, var(--warm-white) 55%, color-mix(in oklab, var(--champagne-soft) 55%, var(--warm-white)) 100%)" }}
    >
      <DotPattern fade="radial" gap={22} size={1.3} color="color-mix(in oklab, var(--teal) 30%, transparent)" />
      <Art className="relative w-[min(94%,700px)]" />
    </div>
  );
}
