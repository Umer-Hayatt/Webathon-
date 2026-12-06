/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  GLOBAL SMILE: HOME PAGE CONFIG
 *  Copy for the hero and the home page navbar.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const brand = {
  name: 'Global Smile',
  tagline: 'Your dental journey, made transparent.',
};

/* ── Hero: the top of the home page ──────────────────────────────────── */
export const hero = {
  headline: ['Your Smile.', 'Your Journey.', 'Total Transparency.'],
  description:
    'Compare dental treatment costs, discover trusted clinics, and follow every step of your treatment journey — all in one place.',
  primary: { label: 'Explore Dental Clinics', href: '/clinics' },
  secondary: { label: 'Discover How It Works', href: '#how' },
  assurances: ['Transparent pricing', 'Trusted clinics', 'Guided journey'],
};

/* ── Home page navbar ────────────────────────────────────────────────── */
export const nav = {
  // '#…' links scroll the home page; '/…' links are routes
  links: [
    { label: 'Find a clinic', href: '/clinics' },
    { label: 'Smile preview', href: '/smile' },
    { label: 'How it works', href: '#how' },
    { label: 'For clinics', href: '#for-clinics' },
  ],
  login: { label: 'Log in', href: '/login' },
  cta: { label: 'Get started', href: '/signup' },
  dashboardCta: { label: 'My dashboard' },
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
