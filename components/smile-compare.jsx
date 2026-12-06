"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Before / after smile for the home page's Smile preview section.
 * Flat illustration (inline SVG): "before" has stained, crooked teeth, a gap
 * and red gums; "after" has white, even teeth and healthy gums. A divider
 * sweeps back and forth on its own until the visitor drags it (or uses the
 * keyboard on the range input). Reduced motion: no sweep.
 */

const W = 600;
const H = 360;

// point on a quadratic curve
const q = (a, c, b, t) => (1 - t) ** 2 * a + 2 * (1 - t) * t * c + t ** 2 * b;

// tooth sizes from the centre outwards (incisors → premolars)
const SIZE = [
  { w: 46, h: 62 },
  { w: 38, h: 56 },
  { w: 36, h: 58 },
  { w: 34, h: 48 },
];

function teeth({ lower = false }) {
  const out = [];
  const n = 8;
  for (let i = 0; i < n; i++) {
    const t = 0.13 + (i * 0.74) / (n - 1);
    const fromCentre = Math.min(Math.abs(i - 3.5) - 0.5, 3);
    const s = SIZE[Math.round(fromCentre)];
    const w = lower ? s.w * 0.82 : s.w;
    const h = lower ? s.h * 0.72 : s.h;
    const x = q(80, 300, 520, t);
    const y = lower ? q(196, 286, 196, t) : q(150, 96, 150, t);
    const lean = (t - 0.5) * (lower ? -18 : 18);
    out.push({ i, x, y, w, h, lean });
  }
  return out;
}

const UPPER = teeth({});
const LOWER = teeth({ lower: true });

// crooked offsets for the "before" smile (deterministic)
const CROOK = [-5, 4, -7, 3, 6, -4, 5, -3];

function Tooth({ x, y, w, h, lean, lower, fill, crook = 0, shine }) {
  // upper teeth hang from the gum line (y), lower teeth stand on it
  const top = lower ? y - h : y;
  const r = w * 0.38;
  return (
    <g transform={`rotate(${lean + crook} ${x} ${lower ? y : top})`}>
      <rect x={x - w / 2} y={top} width={w} height={h} rx={r} fill={fill} stroke="rgba(15,29,51,0.18)" strokeWidth="1.2" />
      {shine && <rect x={x - w / 2 + w * 0.18} y={top + (lower ? h * 0.2 : h * 0.3)} width={w * 0.16} height={h * 0.38} rx={w * 0.08} fill="#fff" opacity="0.7" />}
    </g>
  );
}

function Mouth({ before }) {
  const gum = before ? "#d27a74" : "#eab0a9";
  const tooth = before ? "#e6d39a" : "#fdfbf7";
  return (
    <g>
      {/* mouth interior */}
      <path d="M58 150Q300 64 542 150Q300 352 58 150Z" fill="#2a1420" />
      <path d="M90 200Q300 300 510 200" fill="none" stroke="#7a2e3d" strokeWidth="26" strokeLinecap="round" opacity="0.6" />
      {/* gums */}
      <path d="M62 150Q300 70 538 150L538 166Q300 92 62 166Z" fill={gum} />
      <path d="M78 204Q300 302 522 204L522 214Q300 322 78 214Z" fill={gum} />
      {LOWER.map((t) => (
        <Tooth key={`l${t.i}`} {...t} lower fill={tooth} crook={before ? CROOK[t.i] * 0.8 : 0} shine={!before} />
      ))}
      {UPPER.map((t) =>
        before && t.i === 5 ? null : (
          <Tooth key={`u${t.i}`} {...t} y={t.y + 10} fill={tooth} crook={before ? CROOK[t.i] : 0} shine={!before} />
        )
      )}
      {/* lips */}
      <path d="M40 150Q300 40 560 150Q300 96 40 150Z" fill="#b8655f" />
      <path d="M40 150Q300 380 560 150Q300 336 40 150Z" fill="#c9746d" />
      <path d="M150 300Q300 330 450 300" fill="none" stroke="#fff" strokeOpacity="0.22" strokeWidth="6" strokeLinecap="round" />
    </g>
  );
}

export function SmileCompare({ className = "" }) {
  const [pos, setPos] = useState(0.5);
  const touched = useRef(false);

  // gentle automatic sweep until the visitor takes over
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf;
    const start = performance.now();
    const tick = (now) => {
      if (touched.current) return;
      const t = (now - start) / 1000;
      setPos(0.5 + Math.sin(t * 0.9) * 0.34);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const x = pos * W;
  const take = (v) => {
    touched.current = true;
    setPos(v);
  };

  return (
    <div className={`relative select-none ${className}`}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label="Illustration of a smile before and after treatment">
        <defs>
          <clipPath id="smile-after">
            <rect x={x} y="0" width={W - x} height={H} />
          </clipPath>
        </defs>
        <Mouth before />
        <g clipPath="url(#smile-after)">
          <Mouth />
          {/* sparkle on the new smile */}
          <path className="ill-twinkle" d="M430 112l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z" fill="#c8a96b" />
        </g>
        {/* divider */}
        <line x1={x} y1="10" x2={x} y2={H - 10} stroke="#fdfbf7" strokeWidth="3" />
        <g transform={`translate(${x} ${H / 2})`}>
          <circle r="22" fill="#0f1d33" stroke="#fdfbf7" strokeWidth="3" />
          <path d="M-7-6l-6 6 6 6M7-6l6 6-6 6" fill="none" stroke="#fdfbf7" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>

      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-navy/80 px-3 py-1 text-xs font-semibold text-on-dark">Before</span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-warm-white px-3 py-1 text-xs font-semibold text-navy">After</span>

      {/* the real control: drag anywhere, or use arrow keys */}
      <input
        type="range"
        min={0}
        max={1000}
        value={Math.round(pos * 1000)}
        onChange={(e) => take(e.target.value / 1000)}
        onPointerDown={() => (touched.current = true)}
        aria-label="Compare before and after"
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}
