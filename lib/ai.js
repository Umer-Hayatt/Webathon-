// Gemini aftercare writer with a safe template fallback (demo never breaks).

function template({ patientName, treatment, clinicName, notes }) {
  const first = (patientName || "there").split(" ")[0];
  return `Hi ${first},

Here is your aftercare for your ${treatment} at ${clinicName}.

DO
• Rinse gently with warm salt water 2–3 times a day.
• Take any prescribed medication on schedule.
• Keep brushing softly around the treated area.

AVOID
• Very hot, hard or sticky food for 48 hours.
• Smoking and alcohol for at least 72 hours.

CONTACT US IF
• Bleeding doesn't stop, swelling grows after day 3, or you get a fever.

Doctor's notes: ${notes || "none"}.

Wishing you a quick recovery,
${clinicName}

(General guidance. Always follow your dentist's specific instructions.)`;
}

export async function writeAftercare(ctx) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return { text: template(ctx), ai: false };
  const model = process.env.GEMINI_MODEL || "gemini-flash-latest";
  const prompt = `You are a dental clinic's patient-care assistant. Write a warm, professional aftercare message for a patient who may be travelling home after dental treatment abroad or in another city.

Patient first name: ${(ctx.patientName || "").split(" ")[0]}
Treatment: ${ctx.treatment}
Clinic: ${ctx.clinicName} (${ctx.clinicCity}, ${ctx.clinicCountry})
Patient returns to: ${ctx.homeCountry}
Current stage: ${ctx.stage}
Dentist's notes so far: ${ctx.notes || "none"}

Rules: plain text only (no markdown symbols like ** or #), under 180 words. Sections titled DO, AVOID, CONTACT US IF, each with 2–3 bullet points using "•". Make it specific to the treatment, the notes and travelling (e.g. flying after the procedure). End with the clinic name and a one-line note that this is general guidance.`;
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        cache: "no-store",
      }
    );
    if (!res.ok) throw new Error(`Gemini ${res.status}`);
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("").trim();
    if (!text) throw new Error("empty");
    return { text, ai: true };
  } catch (e) {
    console.error("Gemini failed, using template:", e.message);
    return { text: template(ctx), ai: false };
  }
}
