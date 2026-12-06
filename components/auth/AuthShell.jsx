import Link from "next/link";
import Logo from "@/components/site/Logo";
import { AuthShowcase } from "./AuthShowcase";

/**
 * Split layout for Log in / Create account: the form card on the left and
 * the animated photo panel on the right (hidden on small screens).
 */
export function AuthShell({ title, subtitle, variant, footer, aside, children }) {
  return (
    <div className="mx-auto grid min-h-svh max-w-[1400px] gap-5 p-4 md:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col gap-5">
        <section
          className="flex flex-1 flex-col rounded-[32px] border border-navy/10 px-6 py-8 shadow-[0_1px_0_rgba(15,29,51,0.03)] animate-in fade-in slide-in-from-bottom-3 duration-700 sm:px-12 md:py-10"
          style={{
            background:
              "linear-gradient(180deg, var(--warm-white) 0%, var(--warm-white) 50%, color-mix(in oklab, var(--champagne-soft) 75%, var(--warm-white)) 100%)",
          }}
        >
          <div className="mx-auto flex w-full max-w-[460px] flex-1 flex-col justify-center">
            <Link href="/" className="mx-auto text-navy" aria-label="Global Smile home">
              <Logo />
            </Link>
            <h1 className="mt-6 text-center text-[28px] font-semibold text-navy md:text-[32px]">{title}</h1>
            {subtitle && <p className="mx-auto mt-2 max-w-sm text-center text-sm leading-relaxed text-muted-foreground">{subtitle}</p>}
            <div className="mt-6">{children}</div>
            {footer && <p className="mt-6 text-center text-sm text-muted-foreground">{footer}</p>}
          </div>
        </section>
        {aside}
      </div>

      <div className="hidden lg:block lg:sticky lg:top-6 lg:h-[calc(100svh-3rem)] animate-in fade-in duration-1000">
        <AuthShowcase variant={variant} />
      </div>
    </div>
  );
}

/** Pill input with a leading icon, as in the reference login designs. */
export function AuthInput({ icon: Icon, label, className = "", ...props }) {
  return (
    <label className="block">
      <span className="mb-1 block px-1 text-[12.5px] font-medium text-navy/80">{label}</span>
      <span className="relative block">
        {Icon && <Icon className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-navy/45" />}
        <input
          className={`h-11 w-full rounded-full border border-navy/12 bg-white/85 text-[15px] text-navy shadow-[0_1px_2px_rgba(15,29,51,0.04)] outline-none transition placeholder:text-navy/35 focus:border-teal focus:ring-4 focus:ring-teal/15 ${Icon ? "pl-11 pr-4" : "px-4"} ${className}`}
          {...props}
        />
      </span>
    </label>
  );
}

export const authSelectCls =
  "h-11 w-full appearance-none rounded-full border border-navy/12 bg-white/85 pl-11 pr-10 text-[15px] text-navy shadow-[0_1px_2px_rgba(15,29,51,0.04)] outline-none transition focus:border-teal focus:ring-4 focus:ring-teal/15";

export const authSubmitCls =
  "inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-navy text-[15px] font-semibold text-warm-white shadow-[0_16px_30px_-16px_rgba(15,29,51,0.65)] transition hover:bg-teal-deep active:scale-[0.99]";
