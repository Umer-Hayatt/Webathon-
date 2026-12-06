import Image from "next/image";
import { auth } from "@/config/experience";

/**
 * The animated photo panel beside the Log in / Create account forms: the
 * photo zooms slowly and champagne arcs turn in the corner. All of it is
 * CSS, so it costs nothing to run, and it pauses for prefers-reduced-motion.
 */
export function AuthShowcase({ variant = "login" }) {
  const { image } = auth[variant] || auth.login;

  return (
    <div className="relative isolate h-full min-h-[560px] overflow-hidden rounded-[32px] bg-navy">
      <div className="auth-kenburns absolute inset-0">
        <Image src={image.src} alt={image.alt} fill sizes="(max-width: 1024px) 100vw, 50vw" quality={85} preload className="object-cover" />
      </div>
      {/* soft navy wash keeps the photo calm */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,20,38,0.12)_0%,rgba(10,20,38,0.02)_45%,rgba(10,20,38,0.28)_100%)]" />

      <svg className="auth-arcs absolute -right-40 -top-40 size-[520px] opacity-70" viewBox="0 0 800 800" fill="none" aria-hidden="true">
        {[250, 330, 398].map((r) => (
          <circle key={r} cx="400" cy="400" r={r} stroke="rgba(200,169,107,0.55)" strokeWidth="1" strokeDasharray={r === 330 ? "2 10" : undefined} />
        ))}
      </svg>
    </div>
  );
}
