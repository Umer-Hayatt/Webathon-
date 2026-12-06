import Link from "next/link";
import Logo from "@/components/site/Logo";
import { GridPattern } from "@/components/backgrounds/grid-pattern";

const COLUMNS = [
  { title: "Patients", links: [["/clinics", "Find a clinic"], ["/#how", "How it works"], ["/signup", "Create an account"]] },
  { title: "Clinics", links: [["/#for-clinics", "Why Global Smile"], ["/signup?role=doctor", "Register your clinic"], ["/login", "Clinic log in"]] },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-navy-deep text-on-dark">
      <GridPattern
        fade="top"
        squares={6}
        color="color-mix(in oklab, var(--on-dark) 7%, transparent)"
        accentColor="color-mix(in oklab, var(--teal) 22%, transparent)"
      />
      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-on-dark/70">
            Transparent dental care across borders. Compare the total trip cost, choose a verified clinic, and follow every step.
          </p>
        </div>
        {COLUMNS.map((c) => (
          <div key={c.title}>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne">{c.title}</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {c.links.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="text-on-dark/75 transition-colors hover:text-on-dark">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="relative border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-on-dark/55">© 2026 Global Smile · Your dental journey, made transparent.</p>
      </div>
    </footer>
  );
}
