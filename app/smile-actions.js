"use server";

import { TREATMENT_NAMES } from "@/lib/data";

const PROBLEMS = {
  "Stained or yellow teeth": "Teeth Whitening",
  "Crooked or gapped teeth": "Braces",
  "Missing tooth": "Dental Implant",
  "Broken or chipped tooth": "Crown",
  "Bleeding or swollen gums": "Gum Treatment",
  "Uneven or worn front teeth": "Veneers (per tooth)",
  "Dark or decayed tooth (possible infection)": "Root Canal",
};

/**
 * Look at a teeth photo with Gemini and suggest likely problems.
 * imageB64: JPEG base64 without the data: prefix (resized in the browser).
 * The photo is not stored anywhere.
 */
export async function checkTeethPhoto(imageB64, lang = "en") {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return { error: "Photo check is not available right now." };
  if (typeof imageB64 !== "string" || imageB64.length < 1000 || imageB64.length > 1_500_000) return { error: "Please choose a smaller, clear photo." };
  const model = process.env.GEMINI_MODEL || "gemini-flash-latest";
  const urdu = lang === "ur";
  const prompt = `You help patients choose a dental treatment from a photo of their smile. You are NOT diagnosing.
Look only for what is clearly visible. Allowed problems (use these exact strings):
${Object.keys(PROBLEMS).map((p) => `- ${p}`).join("\n")}

If the photo does not clearly show teeth (blurry, dark, mouth closed, not a mouth), set "retake" to true and give no findings.
Return JSON only:
{"retake": boolean, "retake_tip": string, "findings": [{"problem": string, "confidence": "high"|"medium"|"low", "reason": string}], "summary": string}
At most 3 findings, most important first. Reasons are one short sentence about what you can see.${urdu ? " Write reason, summary and retake_tip in simple Urdu script." : " Write in simple English."}
"summary" is one friendly sentence and must say a dentist will confirm.`;

  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: "image/jpeg", data: imageB64 } }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
      }),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Gemini ${res.status}`);
    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || "";
    const out = JSON.parse(raw.replace(/^```json|```$/g, "").trim());
    const findings = (out.findings || [])
      .filter((f) => PROBLEMS[f.problem])
      .slice(0, 3)
      .map((f) => ({ problem: f.problem, treatment: PROBLEMS[f.problem], confidence: f.confidence || "medium", reason: String(f.reason || "") }))
      .filter((f) => TREATMENT_NAMES.includes(f.treatment));
    return {
      retake: !!out.retake,
      retakeTip: String(out.retake_tip || ""),
      findings,
      summary: String(out.summary || ""),
    };
  } catch (e) {
    console.error("Teeth photo check failed:", e.message);
    return { error: "We couldn't check the photo. Please try again." };
  }
}
