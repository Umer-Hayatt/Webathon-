// Demo reference data. Home prices are estimated national averages (USD).

export const COUNTRIES = {
  Pakistan: { lat: 33.7, lon: 73.1, mult: 0.12, flag: "🇵🇰" },
  "United Kingdom": { lat: 51.5, lon: -0.1, mult: 0.72, flag: "🇬🇧" },
  "United States": { lat: 40.7, lon: -74.0, mult: 1.0, flag: "🇺🇸" },
  Canada: { lat: 43.7, lon: -79.4, mult: 0.85, flag: "🇨🇦" },
  Australia: { lat: -33.9, lon: 151.2, mult: 0.9, flag: "🇦🇺" },
  Germany: { lat: 52.5, lon: 13.4, mult: 0.75, flag: "🇩🇪" },
  "United Arab Emirates": { lat: 25.2, lon: 55.3, mult: 0.62, flag: "🇦🇪" },
  "Saudi Arabia": { lat: 24.7, lon: 46.7, mult: 0.55, flag: "🇸🇦" },
  Turkey: { lat: 41.0, lon: 28.9, mult: 0.22, flag: "🇹🇷" },
  Hungary: { lat: 47.5, lon: 19.0, mult: 0.3, flag: "🇭🇺" },
  Thailand: { lat: 13.75, lon: 100.5, mult: 0.25, flag: "🇹🇭" },
  Malaysia: { lat: 3.1, lon: 101.7, mult: 0.25, flag: "🇲🇾" },
};
export const COUNTRY_NAMES = Object.keys(COUNTRIES);

// Base = typical US price. `nights` = typical stay needed for the treatment.
export const TREATMENTS = {
  "Dental Implant": { base: 4500, nights: 5 },
  "Veneers (per tooth)": { base: 1500, nights: 4 },
  Braces: { base: 6000, nights: 3 },
  "Root Canal": { base: 1400, nights: 2 },
  Crown: { base: 1500, nights: 3 },
  "Teeth Whitening": { base: 700, nights: 1 },
  "Gum Treatment": { base: 1200, nights: 2 },
  "Full Smile Makeover": { base: 15000, nights: 7 },
};
export const TREATMENT_NAMES = Object.keys(TREATMENTS);

// What the patient says → what the clinic does
export const CONDITIONS = {
  "Missing tooth": "Dental Implant",
  "Crooked or gapped teeth": "Braces",
  "Severe tooth pain / infection": "Root Canal",
  "Broken or chipped tooth": "Crown",
  "Stained or yellow teeth": "Teeth Whitening",
  "Bleeding or swollen gums": "Gum Treatment",
  "Uneven or worn front teeth": "Veneers (per tooth)",
  "Complete smile redesign": "Full Smile Makeover",
};

export const HYGIENE_BADGES = [
  "Autoclave sterilisation",
  "Single-use instruments",
  "ISO 9001 certified",
  "PMDC / national licence",
  "Digital low-radiation X-ray",
  "Certified implant brands",
  "English-speaking staff",
  "Airport pickup",
];

export function homePrice(country, treatment) {
  const c = COUNTRIES[country];
  const t = TREATMENTS[treatment];
  if (!c || !t) return null;
  return Math.round((t.base * c.mult) / 10) * 10;
}
