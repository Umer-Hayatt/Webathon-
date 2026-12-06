/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  GLOBAL SMILE — EXPERIENCE CONFIG
 *  All copy, images and timings for the problem → solution story live here.
 * ─────────────────────────────────────────────────────────────────────────────
 *
 *  Timing units
 *  • `opening.*`   → seconds (short autoplay reveal of the first scene)
 *  • everything else (`in`, `out`, `at`, windows) → scroll progress 0 → 1
 *    across the pinned story (1 = Global Smile landing section fully shown)
 *
 *  Highlights: any phrase listed in `highlight` must appear verbatim in its
 *  `text`; it gets the animated champagne colour + underline sweep.
 *
 *  Images: `src` may be a local file (put it in /public/images and use
 *  '/images/name.jpg') or a remote URL from an allowed host (next.config.mjs).
 *  The current photos are free Unsplash placeholders — swap freely.
 */

const unsplash = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=2400&q=80`;

export const brand = {
  name: 'Global Smile',
  tagline: 'Your dental journey, made transparent.',
};

export const images = {
  clinic: { src: unsplash('photo-1629909613654-28e377c37b09'), alt: 'A bright, modern dental clinic treatment room' },
  research: { src: unsplash('photo-1544717302-de2939b7ef71'), alt: 'A woman researching dental clinics on her laptop' },
  costs: { src: unsplash('photo-1768839720849-fef976b3ffff'), alt: 'A calculator and pen on a white desk' },
  travel: { src: unsplash('photo-1787030186318-a9b413ae7f59'), alt: 'A passport resting on a suitcase at an airport terminal' },
  transparency: { src: unsplash('photo-1588776814546-1ffcf47267a5'), alt: 'A dentist examining dental x-ray scans on a light box' },
  consultation: { src: unsplash('photo-1606811841689-23dfddce3e95'), alt: 'A dentist explaining a treatment to a patient in the chair' },
  hero: { src: unsplash('photo-1777331903190-341a3dd0441b'), alt: 'A dentist in conversation with a patient in a modern dental clinic' },
};

/* ── Opening: plays once on load, then scrolling takes over ──────────── */
export const opening = {
  speed: 1,
  scrollCue: 'Scroll to reach the main page',
  /** Session cookie (no expiry): the intro plays once per browser session. */
  seenCookie: 'gs_intro_seen',
};

/* ── The pinned scroll story ─────────────────────────────────────────── */
export const journey = {
  /** Viewport heights of scrolling for the whole story. Larger = slower. */
  length: 5,

  /** Background tone per progress window — the navbar and scrollbar adapt. */
  tones: [
    [0, 'dark'],
    [0.13, 'light'],
    [0.505, 'dark'],
    [0.84, 'light'],
  ],

  /** Progress at which the navbar's full menu appears. */
  revealAt: 0.93,
};

/* ── The story, scene by scene ───────────────────────────────────────── */
export const story = {
  /** Scene 1 — revealed by the opening, leaves on scroll. */
  intro: {
    eyebrow: 'The problem',
    text: 'Quality dental care should not come with financial uncertainty.',
    highlight: ['financial uncertainty.'],
    image: images.clinic,
    out: 0.1,
  },

  /** Scene 2 — the patient looking abroad. */
  research: {
    eyebrow: 'The challenge',
    text: 'Patients looking abroad for affordable dental treatment face an important challenge.',
    highlight: ['an important challenge.'],
    image: images.research,
    // small "quote" cards that float around the photo while comparing prices
    quotes: [
      { clinic: 'Clinic · Istanbul', price: '€ 2,400 ?' },
      { clinic: 'Clinic · Budapest', price: '€ 1,150 + ?' },
      { clinic: 'Clinic · Lisbon', price: 'Price on request' },
    ],
    in: 0.085,
    out: 0.235,
  },

  /** Scene 3 — the three problems, revealed one at a time (any number works). */
  problems: {
    from: 0.265,
    to: 0.47,
    items: [
      { text: 'Unclear treatment costs.', highlight: ['Unclear'], image: images.costs },
      { text: 'Uncertain travel expenses.', highlight: ['Uncertain'], image: images.travel },
      { text: 'Limited transparency.', highlight: ['Limited'], image: images.transparency },
    ],
  },

  /** Scene 4 — opens out of the last problem card. */
  nextSteps: {
    text: 'Even after choosing a clinic, patients often don’t know what happens next.',
    highlight: ['what happens next.'],
    image: images.consultation,
    steps: ['Consultation', 'Treatment plan', 'Travel', 'Procedure', 'Aftercare'],
    in: 0.49,
    out: 0.64,
  },

  /** Final problem statement — read word by word as you scroll. */
  statement: {
    text: 'Patients deserve to know what they will pay, where they will be treated, and what happens throughout their journey.',
    highlight: ['what they will pay,', 'where they will be treated,', 'what happens throughout their journey.'],
    in: 0.655,
    out: 0.82,
  },

  /** The turn: uncertainty → clarity. */
  solution: {
    kicker: 'Introducing Global Smile',
    line: 'Your dental journey, made transparent.',
    highlight: ['transparent.'],
    in: 0.805,
    out: 0.875,
  },
};

/* ── Landing section (assembled at the end of the story) ─────────────── */
export const hero = {
  at: 0.88,
  eyebrow: 'Dental care abroad, made clear',
  headline: ['Your Smile.', 'Your Journey.', 'Total Transparency.'],
  description:
    'Compare dental treatment costs, discover trusted clinics, and follow every step of your treatment journey — all in one place.',
  primary: { label: 'Explore Dental Clinics', href: '/clinics' },
  secondary: { label: 'Discover How It Works', href: '#how' },
  assurances: ['Transparent pricing', 'Trusted clinics', 'Guided journey'],
  image: images.hero,
  // small cards floating over the photo (removed by request; add { title, value } entries to bring them back)
  badges: [],
};

export const nav = {
  // '#…' links scroll the landing page; '/…' links are routes
  links: [
    { label: 'Find a clinic', href: '/clinics' },
    { label: 'How it works', href: '#how' },
    { label: 'Top clinics', href: '#top-clinics' },
    { label: 'For clinics', href: '#for-clinics' },
  ],
  login: { label: 'Log in', href: '/login' },
  cta: { label: 'Get started', href: '/signup' },
  dashboardCta: { label: 'My dashboard' },
};

/* ── Log in / Create account: the animated photo panel ─────────────── */
export const auth = {
  login: {
    image: images.hero,
    caption: "Pick up where you left off: your quotes, your clinic and every step of your treatment.",
  },
  patient: {
    image: images.consultation,
    caption: "Compare the true total cost, choose a verified clinic and follow every step of your treatment.",
  },
  doctor: {
    image: images.clinic,
    caption: "Reach patients from abroad, manage every case in one pipeline and send aftercare in one click.",
  },
  ribbon: ["Transparent pricing", "Verified clinics", "Guided journey", "Personal aftercare"],
  links: [
    { label: "Find a clinic", href: "/clinics" },
    { label: "How it works", href: "/#how" },
  ],
};

/** Brand palette (mirrored as CSS variables in globals.css). */
export const palette = {
  ivory: '#f8f4ec',
  warmWhite: '#fdfbf7',
  navy: '#0f1d33',
  navyDeep: '#0a1426',
  teal: '#4c8a87',
  champagne: '#c8a96b',
};
