import { cn } from "@/lib/utils";

// brand gradients; each clinic always gets the same one
const TONES = [
  "from-[#356e6b] to-[#4c8a87]",
  "from-[#0f1d33] to-[#3b4a60]",
  "from-[#b08f52] to-[#c8a96b]",
  "from-[#4c8a87] to-[#7fb0ab]",
];

function pick(key = "") {
  let h = 0;
  for (const ch of String(key)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TONES[h % TONES.length];
}

function initials(name = "") {
  const words = name.replace(/[^\p{L}\p{N} ]/gu, "").split(/\s+/).filter(Boolean);
  return ((words[0]?.[0] || "") + (words[1]?.[0] || "")).toUpperCase() || "GS";
}

/** A clinic's initials on a brand-gradient tile with a faint dot texture. */
export function ClinicMonogram({ id, name, className }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br text-lg font-semibold tracking-tight text-warm-white shadow-[0_12px_24px_-14px_rgba(15,29,51,0.7)]",
        pick(id || name),
        className
      )}
    >
      <span className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.22)_1px,transparent_1.4px)] bg-[length:8px_8px] opacity-60" />
      <span className="absolute -right-3 -top-3 size-9 rounded-full border border-white/25" />
      <span className="relative">{initials(name)}</span>
    </span>
  );
}
