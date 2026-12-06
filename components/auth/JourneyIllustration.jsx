/**
 * Flat, hand-drawn-style illustration for the home page hero: a patient
 * points at a big tablet showing an itemised cost breakdown and a treatment
 * timeline (two steps done, the current one pulsing), under a globe drawn
 * like the Global Smile mark with a dotted route to a map pin.
 * Original artwork in the Global Smile palette, drawn as inline SVG.
 *
 * Motion is CSS only (the "ill-" classes in globals.css) and stops for
 * prefers-reduced-motion.
 */

const C = {
  navy: "#0f1d33",
  navySoft: "#3b4a60",
  teal: "#4c8a87",
  tealDeep: "#356e6b",
  tealSoft: "#d6e6e3",
  tealMist: "#c4dad6",
  champagne: "#c8a96b",
  champagneSoft: "#ecdfc4",
  sand: "#efe8db",
  warmWhite: "#fdfbf7",
  skin: "#a86f50",
  hair: "#1f1a2e",
  line: "rgba(15,29,51,0.12)",
};

const Tick = ({ x, y }) => (
  <path d={`M${x - 4.5} ${y}l3.2 3.4 6-6.6`} fill="none" stroke={C.warmWhite} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
);

export function JourneyIllustration({ className = "" }) {
  return (
    <svg viewBox="70 50 520 450" className={className} role="img" aria-label="A patient checking the full cost and every step of their treatment on a tablet">
      {/* backdrop blob */}
      <g className="ill-breathe">
        <path d="M108 318c-8-118 92-206 222-208 134-2 236 74 238 196 2 116-96 178-236 180-132 2-216-58-224-168Z" fill={C.tealSoft} />
      </g>

      {/* globe (like the Global Smile mark) + route to a pin */}
      <g className="ill-float ill-delay-1">
        <circle cx="156" cy="150" r="44" fill={C.tealDeep} />
        <ellipse cx="156" cy="150" rx="19" ry="44" fill="none" stroke={C.warmWhite} strokeOpacity="0.45" strokeWidth="2" />
        <path d="M113 138h86" stroke={C.warmWhite} strokeOpacity="0.45" strokeWidth="2" />
        <path d="M134 162c6 9 14 13 22 13s16-4 22-13" fill="none" stroke={C.champagne} strokeWidth="3.5" strokeLinecap="round" />
      </g>
      <path d="M200 128Q330 40 470 96" fill="none" stroke={C.champagne} strokeWidth="2.5" strokeLinecap="round" strokeDasharray="2 9" className="ill-dash" />
      <g className="ill-float ill-delay-2">
        <path d="M478 58c-12 0-21 9-21 21 0 15 21 35 21 35s21-20 21-35c0-12-9-21-21-21Z" fill={C.champagne} />
        <circle cx="478" cy="79" r="7.5" fill={C.warmWhite} />
      </g>

      {/* ground shadows */}
      <g fill={C.navy} opacity="0.07">
        <ellipse cx="206" cy="482" rx="60" ry="9" />
        <ellipse cx="404" cy="486" rx="110" ry="9" />
        <ellipse cx="552" cy="482" rx="34" ry="7" />
      </g>

      {/* tablet: cost breakdown + treatment timeline */}
      <g className="ill-float">
        <rect x="306" y="134" width="200" height="340" rx="26" fill={C.navy} />
        <rect x="316" y="146" width="180" height="316" rx="18" fill={C.warmWhite} />
        <rect x="332" y="164" width="64" height="10" rx="5" fill={C.tealSoft} />
        <circle cx="478" cy="169" r="7" fill={C.champagneSoft} />

        {[
          { y: 200, dot: C.teal, w: 74 },
          { y: 226, dot: C.champagne, w: 58 },
          { y: 252, dot: C.navySoft, w: 86 },
        ].map((row) => (
          <g key={row.y}>
            <circle cx="338" cy={row.y} r="6" fill={row.dot} />
            <rect x="352" y={row.y - 4.5} width={row.w} height="9" rx="4.5" fill={C.sand} />
            <rect x="452" y={row.y - 4.5} width="28" height="9" rx="4.5" fill={C.tealMist} />
          </g>
        ))}
        <path d="M332 276h148" stroke={C.line} strokeWidth="2" />
        <rect x="332" y="290" width="62" height="12" rx="6" fill={C.navy} />
        <rect x="430" y="285" width="50" height="22" rx="11" fill={C.tealDeep} />
        <Tick x={455} y={296} />

        <path d="M342 334v104" stroke={C.tealSoft} strokeWidth="3" />
        <circle cx="342" cy="334" r="10" fill={C.teal} />
        <Tick x={342} y={334} />
        <circle cx="342" cy="368" r="10" fill={C.teal} />
        <Tick x={342} y={368} />
        <circle cx="342" cy="402" r="14" fill={C.champagne} opacity="0.35" className="ill-pulse" />
        <circle cx="342" cy="402" r="10" fill={C.champagne} />
        <circle cx="342" cy="402" r="3.5" fill={C.warmWhite} />
        <circle cx="342" cy="436" r="9" fill={C.warmWhite} stroke={C.tealMist} strokeWidth="3" />
        {[
          { y: 334, w: 84, fill: C.tealSoft },
          { y: 368, w: 66, fill: C.tealSoft },
          { y: 402, w: 98, fill: C.champagneSoft },
          { y: 436, w: 56, fill: C.sand },
        ].map((b) => (
          <rect key={b.y} x="364" y={b.y - 4} width={b.w} height="8" rx="4" fill={b.fill} />
        ))}
      </g>

      {/* shield + sparkles */}
      <g className="ill-float ill-delay-2">
        <path d="M548 214l26 10v18c0 18-11 31-26 38-15-7-26-20-26-38v-18Z" fill={C.tealDeep} />
        <path d="M538 243l7 7 13-14" fill="none" stroke={C.warmWhite} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <path className="ill-twinkle" d="M286 186l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z" fill={C.champagne} />
      <path className="ill-twinkle ill-delay-2" d="M530 330l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5Z" fill={C.champagne} />

      {/* tall plant */}
      <g className="ill-sway">
        <path d="M552 432c0-50-4-92-14-124" fill="none" stroke={C.navySoft} strokeWidth="3" strokeLinecap="round" />
        <path d="M548 372c22-10 34-30 32-56-22 8-34 30-32 56Z" fill={C.teal} />
        <path d="M546 400c-24-6-38-24-40-46 22 2 38 22 40 46Z" fill={C.tealDeep} />
        <path d="M542 336c-16-12-22-32-16-52 16 12 22 32 16 52Z" fill={C.tealDeep} />
      </g>
      <path d="M530 430h44l-6 50h-32Z" fill={C.champagne} />
      <path d="M534 442h36" stroke={C.champagneSoft} strokeWidth="3" />

      {/* patient pointing at the tablet */}
      <g>
        <rect x="190" y="388" width="15" height="88" rx="4" fill={C.navy} />
        <rect x="210" y="388" width="15" height="88" rx="4" fill={C.navy} />
        <rect x="182" y="470" width="25" height="10" rx="5" fill={C.warmWhite} stroke={C.line} />
        <rect x="208" y="470" width="25" height="10" rx="5" fill={C.warmWhite} stroke={C.line} />
        <path d="M174 264c2-18 14-28 30-28h12c16 0 28 10 30 28l6 132h-84Z" fill={C.teal} />
        <path d="M200 236l10 14 10-14" fill="none" stroke={C.tealSoft} strokeWidth="3" strokeLinecap="round" />
        {/* left arm, relaxed */}
        <path d="M176 270l-12 72 13 4 14-68Z" fill={C.teal} />
        <circle cx="170" cy="350" r="7" fill={C.skin} />
        {/* right arm, pointing at the timeline */}
        <path d="M240 262l58 26-6 12-58-22Z" fill={C.teal} />
        <circle cx="300" cy="296" r="7" fill={C.skin} />
        <path d="M304 293l12-4" stroke={C.skin} strokeWidth="4" strokeLinecap="round" />
        {/* head */}
        <rect x="203" y="220" width="14" height="18" rx="5" fill={C.skin} />
        <circle cx="210" cy="206" r="22" fill={C.skin} />
        <path d="M188 204c-4-20 8-34 24-34 16 0 26 12 24 28-4-6-10-10-18-10-6 6-16 8-24 8-2 2-4 5-6 8Z" fill={C.hair} />
      </g>
    </svg>
  );
}
