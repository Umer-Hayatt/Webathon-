/**
 * Flat, hand-drawn-style illustration for the Log in / Create account panel:
 * a dentist welcomes a patient arriving with her suitcase (dental travel),
 * under a floating tooth badge, with a dotted flight path from a map pin to
 * a plane. Original artwork in the Global Smile palette, drawn as inline SVG.
 *
 * Motion is CSS only (see the "ill-" classes in globals.css): the badge,
 * pin and plane float, the plant sways, the flight path's dots travel and
 * the sparkle twinkles. Everything stops for prefers-reduced-motion.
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
  warmWhite: "#fdfbf7",
  skinA: "#c98e6e",
  skinB: "#8d5a3f",
  hairA: "#2b2140",
  hairB: "#5b2a4a",
  line: "rgba(15,29,51,0.12)",
};

export function CareIllustration({ className = "" }) {
  return (
    <svg viewBox="56 40 508 450" className={className} role="img" aria-label="A dentist welcoming a patient who has travelled for treatment">
      <defs>
        <clipPath id="ill-blob">
          <path d="M118 300C108 182 218 104 330 112c122 9 214 72 218 190 4 114-80 176-212 178-130 2-208-62-218-180Z" />
        </clipPath>
      </defs>

      {/* backdrop: soft blob with a clinic window and city behind it */}
      <g className="ill-breathe">
        <path d="M118 300C108 182 218 104 330 112c122 9 214 72 218 190 4 114-80 176-212 178-130 2-208-62-218-180Z" fill={C.tealSoft} />
        <g clipPath="url(#ill-blob)">
          <rect x="140" y="250" width="54" height="240" fill={C.tealMist} />
          <rect x="204" y="300" width="40" height="190" fill={C.tealMist} opacity="0.8" />
          <rect x="420" y="230" width="60" height="260" fill={C.tealMist} />
          <rect x="488" y="290" width="44" height="200" fill={C.tealMist} opacity="0.8" />
          {[0, 1, 2, 3, 4].map((r) => (
            <g key={r} fill={C.tealSoft}>
              <rect x="152" y={268 + r * 30} width="10" height="12" />
              <rect x="172" y={268 + r * 30} width="10" height="12" />
              <rect x="434" y={250 + r * 30} width="10" height="12" />
              <rect x="456" y={250 + r * 30} width="10" height="12" />
            </g>
          ))}
          <g stroke={C.warmWhite} strokeWidth="7" opacity="0.9">
            <line x1="226" y1="90" x2="226" y2="500" />
            <line x1="434" y1="90" x2="434" y2="500" />
            <line x1="100" y1="236" x2="560" y2="236" />
            <line x1="100" y1="380" x2="560" y2="380" />
          </g>
        </g>
      </g>

      {/* flight path: map pin → plane */}
      <path d="M136 150Q330 30 512 112" fill="none" stroke={C.champagne} strokeWidth="2.5" strokeLinecap="round" strokeDasharray="2 9" className="ill-dash" />
      <g className="ill-float ill-delay-1">
        <path d="M136 112c-13 0-23 10-23 23 0 17 23 39 23 39s23-22 23-39c0-13-10-23-23-23Z" fill={C.champagne} />
        <circle cx="136" cy="135" r="8" fill={C.warmWhite} />
      </g>
      <g transform="translate(512 112) rotate(-18)">
        <g className="ill-float ill-delay-2">
        <path d="M-26 0 0-5l24-1c6 0 9 3 9 6s-3 6-9 6L0 5l-26 0Z" fill={C.navy} />
        <path d="M-4-4 8-24h8L8-4Z M-4 4 8 24h8L8 4Z" fill={C.navySoft} />
        <path d="M-22-4l-6-10h6l7 10Z" fill={C.navySoft} />
        </g>
      </g>

      {/* tooth badge */}
      <g className="ill-float">
        <circle cx="330" cy="200" r="74" fill={C.tealDeep} />
        <circle cx="330" cy="200" r="74" fill="none" stroke={C.warmWhite} strokeOpacity="0.18" strokeWidth="10" />
        <path
          d="M300 172c0-16 15-22 30-13 15-9 30-3 30 13 0 18-8 30-10 50-2 18-9 26-14 11-3-10-4-17-6-17s-3 7-6 17c-5 15-12 7-14-11-2-20-10-32-10-50Z"
          fill={C.warmWhite}
        />
        <path d="M312 178c3-6 9-8 14-5" fill="none" stroke={C.tealSoft} strokeWidth="4" strokeLinecap="round" />
        <path className="ill-twinkle" d="M372 140l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z" fill={C.champagne} />
        <path className="ill-twinkle ill-delay-2" d="M286 238l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5Z" fill={C.champagneSoft} />
      </g>

      {/* ground shadows */}
      <g fill={C.navy} opacity="0.07">
        <ellipse cx="112" cy="474" rx="46" ry="8" />
        <ellipse cx="210" cy="474" rx="62" ry="9" />
        <ellipse cx="470" cy="474" rx="84" ry="9" />
      </g>

      {/* plant */}
      <g className="ill-sway">
        <path d="M112 412c0-40 2-70 8-96" fill="none" stroke={C.navySoft} strokeWidth="3" strokeLinecap="round" />
        <path d="M114 370c-30-6-48-28-50-52 28 4 46 24 50 52Z" fill={C.tealDeep} />
        <path d="M116 346c26-12 44-34 42-62-26 10-42 34-42 62Z" fill={C.teal} />
        <path d="M118 322c-22-14-30-36-24-58 20 12 28 34 24 58Z" fill={C.tealDeep} />
        <path d="M114 370c-18-10-32-24-40-40" fill="none" stroke={C.tealSoft} strokeWidth="1.2" opacity="0.6" />
      </g>
      <path d="M86 410h52l-7 62h-38Z" fill={C.navySoft} />
      <path d="M90 424h44M91 436h42" stroke={C.tealSoft} strokeWidth="3" opacity="0.5" />

      {/* dentist */}
      <g>
        <rect x="190" y="388" width="15" height="80" rx="4" fill={C.tealDeep} />
        <rect x="212" y="388" width="15" height="80" rx="4" fill={C.tealDeep} />
        <rect x="183" y="462" width="25" height="10" rx="5" fill={C.warmWhite} stroke={C.line} />
        <rect x="210" y="462" width="25" height="10" rx="5" fill={C.warmWhite} stroke={C.line} />
        <path d="M170 262c2-18 14-26 30-26h18c16 0 28 8 30 26l8 142h-94Z" fill={C.warmWhite} stroke={C.line} strokeWidth="1.5" />
        <path d="M198 236l11 30 11-30Z" fill={C.teal} />
        <path d="M209 266v134" stroke={C.line} strokeWidth="1.5" />
        <circle cx="203" cy="300" r="2" fill={C.navySoft} />
        <circle cx="203" cy="330" r="2" fill={C.navySoft} />
        <path d="M172 266l-12 78 13 4 14-74Z" fill={C.warmWhite} stroke={C.line} strokeWidth="1.5" />
        <circle cx="166" cy="350" r="7" fill={C.skinA} />
        {/* clipboard */}
        <rect x="226" y="296" width="34" height="44" rx="4" fill={C.champagneSoft} stroke={C.line} />
        <rect x="236" y="292" width="14" height="7" rx="2" fill={C.navySoft} />
        <path d="M233 312h20M233 320h20M233 328h12" stroke={C.champagne} strokeWidth="2" strokeLinecap="round" />
        <path d="M246 268l-14 40" stroke={C.warmWhite} strokeWidth="13" strokeLinecap="round" />
        <circle cx="232" cy="314" r="7" fill={C.skinA} />
        {/* stethoscope */}
        <path d="M200 240c-6 26 2 44 12 46 8 2 12-10 12-30" fill="none" stroke={C.navy} strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="212" cy="287" r="4.5" fill={C.navySoft} />
        {/* head */}
        <rect x="202" y="220" width="14" height="18" rx="5" fill={C.skinA} />
        <circle cx="209" cy="206" r="22" fill={C.skinA} />
        <path d="M187 206c-3-24 12-34 25-33 15 1 24 12 20 28-6-9-17-12-29-8-7 3-12 8-16 13Z" fill={C.hairA} />
      </g>

      {/* patient with suitcase */}
      <g>
        <rect x="428" y="392" width="15" height="76" rx="4" fill={C.navy} />
        <rect x="448" y="392" width="15" height="76" rx="4" fill={C.navy} />
        <rect x="420" y="462" width="24" height="10" rx="5" fill={C.navySoft} />
        <rect x="447" y="462" width="24" height="10" rx="5" fill={C.navySoft} />
        <path d="M414 266c2-18 14-28 30-28h12c16 0 28 10 30 28l6 130h-84Z" fill={C.champagne} />
        <path d="M434 238l12 16 12-16" fill="none" stroke={C.champagneSoft} strokeWidth="3" strokeLinecap="round" />
        <path d="M416 270l-14 70 13 4 16-66Z" fill={C.champagne} />
        <circle cx="408" cy="346" r="7" fill={C.skinB} />
        <path d="M484 270l26 70-12 6-26-64Z" fill={C.champagne} />
        <circle cx="506" cy="346" r="7" fill={C.skinB} />
        {/* suitcase */}
        <path d="M498 362v-16h28v16" fill="none" stroke={C.navy} strokeWidth="4" strokeLinejoin="round" />
        <rect x="486" y="360" width="54" height="94" rx="10" fill={C.teal} />
        <path d="M500 372v70M526 372v70" stroke={C.warmWhite} strokeOpacity="0.35" strokeWidth="5" strokeLinecap="round" />
        <circle cx="496" cy="460" r="6" fill={C.navy} />
        <circle cx="530" cy="460" r="6" fill={C.navy} />
        {/* head */}
        <rect x="442" y="222" width="14" height="18" rx="5" fill={C.skinB} />
        <circle cx="449" cy="208" r="22" fill={C.skinB} />
        <path d="M425 212c-4-28 12-42 28-40 18 2 26 18 22 40-1 18 4 32 12 40-16 4-28-8-28-26-6-10-14-14-24-12-2 16-8 28-18 34 6-10 8-22 8-36Z" fill={C.hairB} />
      </g>
    </svg>
  );
}
