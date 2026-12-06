import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { auth } from "@/config/experience";

/**
 * The animated photo panel beside the Log in / Create account forms.
 * The photo zooms slowly, two ribbons drift across it, and champagne arcs
 * turn in the corner. All of it is CSS, so it costs nothing to run and pauses
 * for prefers-reduced-motion.
 */
export function AuthShowcase({ variant = "login" }) {
  const { image, caption } = auth[variant] || auth.login;
  const words = [...auth.ribbon, ...auth.ribbon, ...auth.ribbon];

  return (
    <div className="relative isolate h-full min-h-[560px] overflow-hidden rounded-[32px] bg-navy">
      <div className="auth-kenburns absolute inset-0">
        <Image src={image.src} alt={image.alt} fill sizes="(max-width: 1024px) 100vw, 50vw" quality={85} preload className="object-cover" />
      </div>
      {/* navy wash: keeps the photo calm and the ribbons readable */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,20,38,0.15)_0%,rgba(10,20,38,0.05)_40%,rgba(10,20,38,0.7)_100%)]" />

      <svg className="auth-arcs absolute -right-40 -top-40 size-[520px] opacity-70" viewBox="0 0 800 800" fill="none" aria-hidden="true">
        {[250, 330, 398].map((r) => (
          <circle key={r} cx="400" cy="400" r={r} stroke="rgba(200,169,107,0.55)" strokeWidth="1" strokeDasharray={r === 330 ? "2 10" : undefined} />
        ))}
      </svg>

      {/* drifting ribbons */}
      <div className="absolute inset-x-[-10%] top-[54%] -rotate-6" aria-hidden="true">
        <Ribbon words={words} />
      </div>
      <div className="absolute inset-x-[-10%] top-[64%] rotate-3" aria-hidden="true">
        <Ribbon words={words} reverse muted />
      </div>

      {/* glass bar */}
      <div className="absolute inset-x-5 bottom-5 rounded-3xl border border-white/20 bg-white/10 p-4 text-on-dark backdrop-blur-xl md:inset-x-7 md:bottom-7 md:p-5">
        <div className="grid grid-cols-2 gap-3">
          {auth.links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/35 text-sm font-semibold transition-colors hover:bg-white hover:text-navy"
            >
              {l.label}
              <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          ))}
        </div>
        <p className="mt-3 px-1 text-sm leading-relaxed text-on-dark/80">{caption}</p>
      </div>
    </div>
  );
}

function Ribbon({ words, reverse = false, muted = false }) {
  const row = (
    <div className="flex shrink-0 items-center gap-6 pr-6">
      {words.map((w, i) => (
        <span key={i} className="flex items-center gap-6 whitespace-nowrap">
          {w}
          <span className="text-champagne">✦</span>
        </span>
      ))}
    </div>
  );
  return (
    <div
      className={`flex overflow-hidden border-y py-2.5 text-[15px] font-medium tracking-tight shadow-[0_10px_30px_-12px_rgba(10,20,38,0.5)] backdrop-blur-md ${
        muted ? "border-white/15 bg-white/25 text-navy/80" : "border-white/30 bg-warm-white/80 text-navy"
      }`}
    >
      <div className={`auth-marquee flex ${reverse ? "auth-marquee-reverse" : ""}`}>
        {row}
        {row}
      </div>
    </div>
  );
}
