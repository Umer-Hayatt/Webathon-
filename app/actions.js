"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getSession, homeFor } from "@/lib/auth";
import { quote } from "@/lib/quote";
import { TREATMENT_NAMES } from "@/lib/data";
import { writeAftercare, aftercareReply } from "@/lib/ai";
import { buildSlots } from "@/lib/slots";
import { redFlags } from "@/lib/triage";

const back = (path, msg, key = "error") => redirect(`${path}${path.includes("?") ? "&" : "?"}${key}=${encodeURIComponent(msg)}`);

// ---------- AUTH ----------
export async function signUp(formData) {
  const supabase = await createClient();
  const role = formData.get("role") === "doctor" ? "doctor" : "patient";
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        role,
        full_name: formData.get("full_name"),
        home_country: formData.get("home_country") || null,
        city: formData.get("city") || null,
        phone: formData.get("phone") || null,
      },
    },
  });
  if (error) back(`/signup?role=${role}`, error.message);
  if (!data.session) {
    const { error: e2 } = await supabase.auth.signInWithPassword({ email, password });
    if (e2) back("/login", "Account created. Please confirm your email, then log in.", "info");
  }
  redirect(role === "doctor" ? "/doctor/clinic" : "/patient");
}

export async function signIn(formData) {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email") || "").trim(),
    password: String(formData.get("password") || ""),
  });
  if (error) back("/login", error.message);
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
  const next = formData.get("next");
  redirect(next && String(next).startsWith("/") ? String(next) : homeFor(profile?.role));
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

// ---------- CLINIC (doctor) ----------
export async function saveClinic(formData) {
  const { supabase, user, profile } = await getSession();
  if (profile?.role !== "doctor") redirect("/");
  const row = {
    owner_id: user.id,
    name: formData.get("name"),
    city: formData.get("city"),
    country: formData.get("country"),
    description: formData.get("description") || "",
    phone: formData.get("phone") || null,
    doctor_name: formData.get("doctor_name") || profile.full_name,
    years_experience: Number(formData.get("years_experience") || 0),
    hotel_per_night: Number(formData.get("hotel_per_night") || 40),
    hygiene_badges: formData.getAll("hygiene_badges"),
    working_days: formData.getAll("working_days").map(Number),
    open_time: formData.get("open_time") || "10:00",
    close_time: formData.get("close_time") || "18:00",
    slot_minutes: Number(formData.get("slot_minutes") || 30),
  };
  const { data: clinic, error } = await supabase.from("clinics").upsert(row, { onConflict: "owner_id" }).select().single();
  if (error) back("/doctor/clinic", error.message);

  const prices = TREATMENT_NAMES.map((t) => ({ clinic_id: clinic.id, treatment: t, price_usd: formData.get(`price:${t}`) }))
    .filter((p) => p.price_usd !== null && p.price_usd !== "")
    .map((p) => ({ ...p, price_usd: Number(p.price_usd) }));
  await supabase.from("clinic_prices").delete().eq("clinic_id", clinic.id);
  if (prices.length) {
    const { error: pe } = await supabase.from("clinic_prices").insert(prices);
    if (pe) back("/doctor/clinic", pe.message);
  }
  revalidatePath("/", "layout");
  back("/doctor/clinic", "Clinic profile saved.", "ok");
}

// ---------- CASES ----------
export async function bookCase(formData) {
  const { supabase, user, profile } = await getSession();
  const clinicId = formData.get("clinic_id");
  const treatment = formData.get("treatment");
  if (!user) redirect(`/login?next=/clinics/${clinicId}`);
  if (profile.role !== "patient") back(`/clinics/${clinicId}`, "Only patient accounts can book treatments.");
  const homeCountry = formData.get("home_country") || profile.home_country || "United Kingdom";
  const homeCity = String(formData.get("city") ?? profile.city ?? "");
  const people = Math.min(5, Math.max(1, Number(formData.get("people")) || 1));
  const stay = formData.get("stay") === "1";
  const here = `/clinics/${clinicId}?treatment=${encodeURIComponent(treatment)}&home=${encodeURIComponent(homeCountry)}&city=${encodeURIComponent(homeCity)}&people=${people}&stay=${stay ? 1 : 0}`;

  const { data: c } = await supabase.from("clinics").select("*, clinic_prices(treatment, price_usd)").eq("id", clinicId).single();
  if (!c) back("/clinics", "Clinic not found");
  const prices = Object.fromEntries(c.clinic_prices.map((p) => [p.treatment, p.price_usd]));
  const [q] = quote({ treatment, homeCountry, homeCity, clinics: [{ ...c, prices }], people, stay });
  if (!q) back(here, "This clinic doesn't offer that treatment.");

  const appointment = String(formData.get("appointment_at") || "");
  if (!appointment) back(here, "Please pick an appointment time.");
  const now = new Date();
  const { data: taken } = await supabase.rpc("clinic_taken_slots", {
    p_clinic: clinicId, p_from: now.toISOString(), p_to: new Date(now.getTime() + 21 * 864e5).toISOString(),
  });
  const free = buildSlots({ clinic: c, taken: taken || [], days: 14, now }).flatMap((d) => d.slots.map((s) => s.iso));
  if (!free.includes(new Date(appointment).toISOString())) back(here, "That time is no longer free. Please pick another.");

  const { data: created, error } = await supabase.from("cases").insert({
    appointment_at: appointment,
    patient_id: user.id,
    clinic_id: clinicId,
    treatment,
    home_country: homeCountry,
    home_cost: q.homeCost,
    clinic_cost: q.clinicCost,
    travel_cost: q.travelCost,
    total_cost: q.totalCost,
    savings: q.savings,
    note: formData.get("note") || "",
    trip: q.pk ? { from: homeCity, to: c.city, ...q.pk } : null,
  }).select("id").single();
  if (error) back(here, error.code === "23505" ? "That time was just taken. Please pick another." : error.message);
  redirect(`/patient/cases/${created.id}?ok=${encodeURIComponent("Appointment booked. The clinic has your request.")}`);
}

export async function advanceCase(formData) {
  const supabase = await createClient();
  const id = formData.get("case_id");
  const { error } = await supabase.rpc("advance_case", {
    p_case: id,
    p_note: formData.get("note") || "",
    p_decline: formData.get("decline") === "1",
  });
  if (error) back(`/doctor/cases/${id}`, error.message);
  revalidatePath(`/doctor/cases/${id}`);
  redirect(`/doctor/cases/${id}`);
}

export async function generateAftercare(caseId) {
  const { supabase, profile } = await getSession();
  if (profile?.role !== "doctor") return { error: "Not allowed" };
  const { data: c } = await supabase
    .from("cases")
    .select("*, clinics(name, city, country), profiles!cases_patient_id_fkey(full_name), case_events(note, stage, created_at)")
    .eq("id", caseId)
    .single();
  if (!c) return { error: "Case not found" };
  const notes = (c.case_events || [])
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map((e) => e.note).filter(Boolean).join("; ");
  const { text, ai } = await writeAftercare({
    patientName: c.profiles?.full_name,
    treatment: c.treatment,
    clinicName: c.clinics.name,
    clinicCity: c.clinics.city,
    clinicCountry: c.clinics.country,
    homeCountry: c.home_country,
    stage: c.stage,
    notes,
    brief: c.doctor_brief,
    bookingNote: c.note,
  });
  return { text, ai };
}

export async function sendMessage(formData) {
  const { supabase, user } = await getSession();
  const id = formData.get("case_id");
  const body = String(formData.get("body") || "").trim();
  if (!body) back(`/doctor/cases/${id}?tab=chat`, "Message is empty.");
  const { error } = await supabase.from("messages").insert({
    case_id: id, body, created_by: user.id, ai_generated: formData.get("ai") === "1",
  });
  if (error) back(`/doctor/cases/${id}`, error.message);
  back(`/doctor/cases/${id}?tab=chat`, "Aftercare sent to the patient.", "ok");
}

export async function submitReview(formData) {
  const { supabase, user } = await getSession();
  const id = formData.get("case_id");
  const { error } = await supabase.from("reviews").insert({
    case_id: id,
    clinic_id: formData.get("clinic_id"),
    patient_id: user.id,
    rating: Number(formData.get("rating")),
    comment: formData.get("comment") || "",
  });
  if (error) back(`/patient/cases/${id}`, error.message);
  back(`/patient/cases/${id}`, "Thanks! Your review is live.", "ok");
}

// ---------- ADMIN ----------
export async function setClinicStatus(formData) {
  const { supabase, profile } = await getSession();
  if (profile?.role !== "admin") redirect("/");
  const { error } = await supabase.from("clinics").update({ status: formData.get("status") }).eq("id", formData.get("clinic_id"));
  if (error) back("/admin", error.message);
  revalidatePath("/admin");
  redirect("/admin");
}

// ---------- AI AFTERCARE CHAT ----------
const chatPath = (role, id) => (role === "doctor" ? `/doctor/cases/${id}?tab=chat` : `/patient/cases/${id}#chat`);

export async function patientChat(formData) {
  const { supabase, user } = await getSession();
  const id = String(formData.get("case_id"));
  const body = String(formData.get("body") || "").trim().slice(0, 2000);
  if (!user || !body) redirect(chatPath("patient", id));
  const { data: c } = await supabase
    .from("cases").select("*, clinics(name, doctor_name), chat_messages(sender, body, created_at), case_events(note, created_at)").eq("id", id).single();
  if (!c || c.patient_id !== user.id) redirect("/patient");

  const flags = redFlags(body);
  await supabase.from("chat_messages").insert({ case_id: id, sender: "patient", body, flagged: flags.length > 0 });

  let reply, escalate = flags.length > 0;
  if (escalate) {
    reply = `⚠️ ${flags.join(", ")}: this needs your dentist, so I have alerted ${c.clinics?.doctor_name || "the clinic"} right now.\nآپ کے ڈاکٹر کو فوراً اطلاع دے دی گئی ہے۔\nIf you have trouble breathing or swallowing, or a high fever, go to the nearest hospital emergency now.`;
  } else {
    const history = [...(c.chat_messages || [])].sort((a, b) => a.created_at.localeCompare(b.created_at));
    // The dentist's own words stay in context even after they scroll out of the last 10 messages.
    const instructions = history.filter((m) => m.sender === "doctor").slice(-3).map((m) => m.body).join("\n---\n");
    const notes = [...(c.case_events || [])].sort((a, b) => a.created_at.localeCompare(b.created_at)).map((e) => e.note).filter(Boolean).join("; ");
    const r = await aftercareReply({
      treatment: c.treatment, clinicName: c.clinics?.name, doctorName: c.clinics?.doctor_name,
      brief: c.doctor_brief, notes, bookingNote: c.note, instructions, stage: c.stage, history, message: body,
    });
    reply = r.text;
    escalate = r.escalate;
  }
  await supabase.from("chat_messages").insert({ case_id: id, sender: "ai", body: reply, flagged: escalate });
  if (escalate) await supabase.rpc("set_needs_doctor", { p_case: id, p_value: true });
  revalidatePath(`/patient/cases/${id}`);
  redirect(chatPath("patient", id));
}

export async function alertDoctor(formData) {
  const { supabase } = await getSession();
  const id = String(formData.get("case_id"));
  const { error } = await supabase.rpc("set_needs_doctor", { p_case: id, p_value: true });
  if (!error) await supabase.from("chat_messages").insert({ case_id: id, sender: "patient", body: "🚨 I asked for my doctor to check on me.", flagged: true });
  redirect(chatPath("patient", id));
}

export async function doctorChat(formData) {
  const { supabase, user } = await getSession();
  const id = String(formData.get("case_id"));
  const body = String(formData.get("body") || "").trim().slice(0, 2000);
  if (body) await supabase.from("chat_messages").insert({ case_id: id, sender: "doctor", body });
  if (formData.get("resolve") === "1") await supabase.rpc("set_needs_doctor", { p_case: id, p_value: false });
  revalidatePath(`/doctor/cases/${id}`);
  redirect(chatPath("doctor", id));
}

export async function saveBrief(formData) {
  const { supabase } = await getSession();
  const id = String(formData.get("case_id"));
  const { error } = await supabase.rpc("set_doctor_brief", { p_case: id, p_brief: String(formData.get("brief") || "").slice(0, 3000) });
  if (error) back(`/doctor/cases/${id}?tab=chat`, error.message);
  back(`/doctor/cases/${id}?tab=chat`, "The AI assistant is briefed.", "ok");
}

// ---------- SCHEDULE (doctor) ----------
export async function toggleBlock(formData) {
  const { supabase, user, profile } = await getSession();
  if (profile?.role !== "doctor") redirect("/");
  const { data: clinic } = await supabase.from("clinics").select("id").eq("owner_id", user.id).single();
  const startsAt = new Date(String(formData.get("starts_at"))).toISOString();
  const week = formData.get("week") || "0";
  if (formData.get("blocked") === "1") {
    await supabase.from("clinic_blocks").delete().eq("clinic_id", clinic.id).eq("starts_at", startsAt);
  } else {
    await supabase.from("clinic_blocks").insert({ clinic_id: clinic.id, starts_at: startsAt });
  }
  revalidatePath("/doctor/schedule");
  redirect(`/doctor/schedule?week=${week}`);
}
