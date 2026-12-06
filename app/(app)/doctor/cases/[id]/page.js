import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Phone, Mail, Sparkles } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { money, currencyFor } from "@/lib/quote";
import { STAGE_LABEL, NEXT_ACTION_LABEL, AFTERCARE_STAGES, stageVariant } from "@/lib/stages";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Flash, Timeline, Field, inputCls } from "@/components/bits";
import { advanceCase, saveBrief } from "@/app/actions";
import { CareChat } from "@/components/care-chat";
import { formatAppointment } from "@/lib/slots";
import { AftercareComposer } from "./aftercare";

export default async function DoctorCase({ params, searchParams }) {
  const { id } = await params;
  const sp = await searchParams;
  const { supabase } = await requireRole("doctor");
  const { data: c } = await supabase
    .from("cases")
    .select("*, profiles!cases_patient_id_fkey(full_name, phone, email, home_country, city), case_events(*), messages(*), chat_messages(*), clinics(country)")
    .eq("id", id).single();
  if (!c) notFound();
  const events = [...c.case_events].sort((a, b) => a.created_at.localeCompare(b.created_at));
  const messages = [...c.messages].sort((a, b) => b.created_at.localeCompare(a.created_at));
  const p = c.profiles || {};
  const open = !["completed", "declined"].includes(c.stage);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link href="/doctor" className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> All cases</Link>
      <Flash sp={sp} />
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{p.full_name || "Patient"}: {c.treatment}</h1>
          <p className="text-muted-foreground">From {c.trip?.from || p.city ? `${c.trip?.from || p.city}, ` : ""}{c.home_country} · requested {new Date(c.created_at).toLocaleDateString("en-GB")}</p>
          {c.appointment_at && <p className="mt-1 font-medium">Appointment: {formatAppointment(c.appointment_at, c.clinics?.country)}{c.trip?.km ? ` · travelling ~${c.trip.km} km (${c.trip.people > 1 ? `with ${c.trip.people - 1} companion${c.trip.people > 2 ? "s" : ""}` : "alone"})` : ""}</p>}
        </div>
        <Badge variant={stageVariant(c.stage)} className="h-7 px-3 text-sm">{STAGE_LABEL[c.stage]}</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {open && (
            <section className="rounded-2xl border border-primary/30 bg-card p-6">
              <h2 className="font-semibold">Next step</h2>
              <form action={advanceCase} className="mt-4 space-y-3">
                <input type="hidden" name="case_id" value={c.id} />
                <Field label="Note for the patient (shown on their timeline)">
                  <textarea name="note" rows={2} className={`${inputCls} h-auto py-2`} placeholder="e.g. Implant placed in lower left molar, healing well" />
                </Field>
                <div className="flex flex-wrap gap-2">
                  <Button type="submit">{NEXT_ACTION_LABEL[c.stage]}</Button>
                  {c.stage === "requested" && <Button type="submit" name="decline" value="1" variant="destructive">Decline</Button>}
                </div>
              </form>
            </section>
          )}

          {AFTERCARE_STAGES.includes(c.stage) && (
            <section className="rounded-2xl border bg-card p-6">
              <h2 className="flex items-center gap-2 font-semibold"><Sparkles className="size-4 text-primary" /> AI aftercare</h2>
              <p className="text-sm text-muted-foreground">Gemini writes a personalised message from the treatment and your notes. Review, edit, send.</p>
              <AftercareComposer caseId={c.id} phone={p.phone} />
            </section>
          )}

          {c.stage !== "declined" && (
            <section className="rounded-2xl border bg-card p-6">
              <h2 className="flex items-center gap-2 font-semibold"><Sparkles className="size-4 text-primary" /> Brief the AI assistant</h2>
              <p className="text-sm text-muted-foreground">What did you find and do? What is normal for this patient, and what should worry them? The AI answers the patient using only this and standard aftercare.</p>
              <form action={saveBrief} className="mt-3 space-y-2">
                <input type="hidden" name="case_id" value={c.id} />
                <textarea name="brief" rows={3} defaultValue={c.doctor_brief || ""} className={`${inputCls} h-auto py-2`}
                  placeholder="e.g. Lower left molar root canal, temporary filling. Mild pain 2–3 days is normal; Panadol if needed. Permanent crown on next visit." />
                <Button type="submit" variant="outline" size="sm">Save briefing</Button>
              </form>
            </section>
          )}

          {c.stage !== "declined" && (
            <CareChat role="doctor" caseId={c.id} messages={c.chat_messages} needsDoctor={c.needs_doctor} />
          )}

          <section className="rounded-2xl border bg-card p-6">
            <h2 className="mb-6 font-semibold">Timeline (as the patient sees it)</h2>
            <Timeline stage={c.stage} events={events} />
          </section>

          {messages.length > 0 && (
            <section className="rounded-2xl border bg-card p-6">
              <h2 className="font-semibold">Sent messages</h2>
              <div className="mt-4 space-y-3">
                {messages.map((m) => (
                  <div key={m.id} className="rounded-xl border bg-muted/40 p-4 text-sm">
                    <div className="mb-2 text-xs text-muted-foreground">{new Date(m.created_at).toLocaleString("en-GB")} {m.ai_generated && "· AI"}</div>
                    <p className="whitespace-pre-wrap">{m.body}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-6">
          <section className="rounded-2xl border bg-card p-6 text-sm">
            <h2 className="mb-3 font-semibold">Patient</h2>
            <div className="space-y-2">
              <div>{p.full_name}</div>
              {p.email && <div className="flex items-center gap-2 text-muted-foreground"><Mail className="size-4" />{p.email}</div>}
              {p.phone && <div className="flex items-center gap-2 text-muted-foreground"><Phone className="size-4" />{p.phone}</div>}
            </div>
            {c.note && <div className="mt-4 rounded-lg bg-muted p-3"><div className="text-xs text-muted-foreground">Patient's message</div>{c.note}</div>}
          </section>
          <section className="rounded-2xl border bg-card p-6 text-sm">
            <h2 className="mb-3 font-semibold">Booked quote</h2>
            <div className="space-y-2">
              <div className="flex justify-between"><span className="text-muted-foreground">Your fee</span><span className="font-medium">{money(c.clinic_cost, currencyFor(c.home_country))}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Patient's travel</span><span>{money(c.travel_cost, currencyFor(c.home_country))}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Price at their home</span><span>{money(c.home_cost, currencyFor(c.home_country))}</span></div>
              <div className="flex justify-between font-medium text-primary"><span>Patient saves</span><span>{money(c.savings, currencyFor(c.home_country))}</span></div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
