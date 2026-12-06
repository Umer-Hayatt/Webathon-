// Gemini aftercare writer with a safe template fallback (demo never breaks).

/**
 * Everything the dentist has told us about THIS patient, as one prompt block.
 * Shared by the aftercare draft and the aftercare chat so both know the same facts.
 */
function patientContext({ brief, notes, bookingNote, instructions } = {}) {
  const clip = (s, n) => String(s || "").trim().slice(0, n);
  return `Dentist's briefing about this patient (follow it closely; it overrides general advice): """${clip(brief, 3000) || "No special notes. Use standard aftercare for this treatment."}"""
Dentist's notes at each treatment stage: ${clip(notes, 1500) || "none"}
What the patient wrote when booking: ${clip(bookingNote, 800) || "nothing"}${instructions ? `
Aftercare instructions the dentist already sent this patient (stay consistent with them): """${clip(instructions, 3000)}"""` : ""}`;
}

function template(ctx) {
  const { patientName, treatment, clinicName, notes } = ctx;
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

Doctor's notes: ${[ctx.brief, notes].filter(Boolean).join("; ") || "none"}.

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
${patientContext(ctx)}

Rules: plain text only (no markdown symbols like ** or #), under 180 words. Sections titled DO, AVOID, CONTACT US IF, each with 2–3 bullet points using "•". Make it specific to the treatment, the dentist's briefing and notes (medicines, restrictions, health conditions) and travelling (e.g. flying after the procedure). End with the clinic name and a one-line note that this is general guidance.`;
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

// ---------- shared Gemini call ----------
async function gemini(prompt, { json = false } = {}) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || "gemini-flash-latest";
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        ...(json ? { generationConfig: { responseMimeType: "application/json" } } : {}),
      }),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Gemini ${res.status}`);
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("").trim();
    if (!text) throw new Error("empty");
    return json ? JSON.parse(text) : text;
  } catch (e) {
    console.error("Gemini failed:", e.message);
    return null;
  }
}

/**
 * Patient describes the problem in any language (English, Urdu, Roman Urdu, Punjabi…).
 * Returns { treatment, summary, advice, ai }.
 */
export async function understandProblem(text, treatments) {
  const { guessTreatment } = await import("./triage");
  const out = await gemini(
    `A dental patient in Pakistan described their problem (it may be English, Urdu script, Roman Urdu, Punjabi, Saraiki or Pashto):
"""${String(text).slice(0, 1000)}"""

Pick the single most likely treatment from this exact list: ${treatments.join(", ")}.
Reply as JSON: {"treatment": "<one item from the list>", "summary": "<one short English sentence of what the patient said>", "advice": "<one short reassuring sentence in the SAME language/script the patient used, saying a dentist will confirm at the consultation>"}`,
    { json: true },
  );
  if (out && treatments.includes(out.treatment)) return { ...out, ai: true };
  return { treatment: guessTreatment(text) || "Root Canal", summary: "", advice: "", ai: false };
}

/**
 * Aftercare chat reply. The AI only reassures with the doctor's own guidance;
 * red flags are handled by rules before this is called.
 */
export async function aftercareReply({ treatment, clinicName, doctorName, brief, notes, bookingNote, instructions, stage, history, message }) {
  const convo = history.slice(-10).map((m) => `${m.sender === "patient" ? "Patient" : m.sender === "doctor" ? "Doctor" : "Assistant"}: ${m.body}`).join("\n");
  const text = await gemini(`You are the aftercare assistant for ${clinicName} (dentist: ${doctorName || "the dentist"}). The patient had: ${treatment} (stage: ${stage}).
${patientContext({ brief, notes, bookingNote, instructions })}

Conversation so far:
${convo}
Patient: ${message}

Rules:
- Reply in the SAME language and script the patient used (Urdu script, Roman Urdu or English).
- Plain text, max 90 words, warm and calm.
- Only give guidance that is standard for this treatment or in the dentist's briefing, notes or instructions above. If they conflict, the dentist's words win. Never diagnose, never prescribe new medicine or doses.
- If what they describe is normal for this stage, say so and give 2–3 practical tips.
- If you are not sure it's normal, say you are passing it to the dentist and start your reply with the exact token [ESCALATE].
- Remind them the dentist can read this chat.`);
  if (!text) {
    return {
      text: "Thank you for the update. I've noted it for your dentist, who can see this chat. Keep the area clean, rinse gently with warm salt water, and avoid very hot or hard food. If pain, swelling or bleeding gets worse, tap 'Alert my doctor'.",
      escalate: false,
      ai: false,
    };
  }
  const escalate = text.startsWith("[ESCALATE]");
  return { text: text.replace("[ESCALATE]", "").trim(), escalate, ai: true };
}
