// Rule-based safety net. Runs before / without the AI, so red flags never depend on a model.
// Covers English, Roman Urdu and Urdu script.

const RED_FLAGS = [
  { label: "fever", words: ["fever", "bukhar", "bukhaar", "بخار", "temperature"] },
  { label: "swelling", words: ["swelling spreading", "swelling getting worse", "face swollen", "soojan barh", "sojan barh", "chehra sooj", "chehra suj", "سوجن بڑھ", "چہرہ سوج"] },
  { label: "bleeding that won't stop", words: ["bleeding won't stop", "bleeding wont stop", "bleeding not stop", "khoon nahi ruk", "khoon band nahi", "خون نہیں رک", "خون بند نہیں"] },
  { label: "trouble swallowing or breathing", words: ["can't swallow", "cant swallow", "difficulty swallowing", "can't breathe", "cant breathe", "nigalna mushkil", "nigal nahi", "saans", "نگل", "سانس"] },
  { label: "pus", words: ["pus", "peep", "پیپ", "rasao", "ریشہ"] },
  { label: "severe pain getting worse", words: ["unbearable", "worst pain", "pain getting worse", "dard barh", "bardasht nahi", "شدید درد", "درد بڑھ", "برداشت نہیں"] },
];

export function redFlags(text) {
  const t = String(text || "").toLowerCase();
  return RED_FLAGS.filter((f) => f.words.some((w) => t.includes(w))).map((f) => f.label);
}

// Problem → treatment keyword fallback (used when Gemini is unavailable).
const KEYWORDS = [
  ["Gum Treatment", ["gum", "masoor", "masor", "مسوڑ", "مسوڑھ"]],
  ["Dental Implant", ["missing", "gir gaya", "nikal", "toot kar gir", "no tooth", "gap where", "دانت نکل", "گر گیا"]],
  ["Crown", ["broken", "chipped", "cracked", "toot", "tut", "ٹوٹ"]],
  ["Braces", ["crooked", "tedhe", "terhe", "tedha", "ٹیڑھ", "gap between", "faasla"]],
  ["Teeth Whitening", ["yellow", "stain", "peela", "peelay", "پیل", "daag", "داغ"]],
  ["Veneers (per tooth)", ["worn", "uneven", "ghis", "گھس"]],
  ["Root Canal", ["pain", "dard", "درد", "ache", "sensitive", "thanda", "garam lag", "infection", "keera", "کیڑا"]],
];

export function guessTreatment(text) {
  const t = String(text || "").toLowerCase();
  for (const [treatment, words] of KEYWORDS) if (words.some((w) => t.includes(w))) return treatment;
  return null;
}
