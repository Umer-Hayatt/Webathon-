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

const TABS = [
  { key: "overview", label: "Overview" },
  { key: "chat", label: "Patient chat" },
  { key: "aftercare", label: "Aftercare" },
];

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
  const tab = ["overview", "chat", "aftercare"].includes(sp.tab) ? sp.tab : c.needs_doctor ? "chat" : "overview";
  const cur = currencyFor(c.home_country);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link href="/doctor" className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> All cases</Link>
      <Flash sp={sp} />
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{p.full_name || "Patient"}: {c.treatment}</h1>
          <p className="mt-1 text-muted-foreground">
            {c.appointment_at ? <b className="text-foreground">{formatAppointment(c.appointment_at, c.clinics?.country)}</b> : "No appointment yet"}
            {" · "}from {c.trip?.from || p.city || c.home_country}{c.trip?.km ? ` (${c.trip.km} km)` : ""}
          </p>
        </div>
        <Badge variant={stageVariant(c.stage)} className="h-7 px-3 text-sm">{STAGE_LABEL[c.stage]}</Badge>
      </div>

      <nav className="mb-6 flex gap-1 rounded-full border bg-card p-1 text-sm font-medium w-fit">
        {TABS.filter((t) => t.key !== "chat" || c.stage !== "declined").map((t) => (
          <Link key={t.key} href={`/doctor/cases/${c.id}?tab=${t.key}`}
            className={`relative rounded-full px-4 py-1.5 transition ${tab === t.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
            {t.label}
            {t.key === "chat" && c.needs_doctor && <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-destructive" />}
          </Link>
        ))}
      </nav>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          {tab === "overview" && (
            <>
              {open && (
                <section className="rounded-2xl border border-primary/30 bg-card p-6">
                  <h2 className="font-semibold">Next step</h2>
                  <form action={advanceCase} className="mt-4 space-y-3">
                    <input type="hidden" name="case_id" value={c.id} />
                    <textarea name="note" rows={2} className={`${inputCls} h-auto py-2`} placeholder="Note for the patient (optional), e.g. Healing well" />
                    <div className="flex flex-wrap gap-2">
                      <Button type="submit">{NEXT_ACTION_LABEL[c.stage]}</Button>
                      {c.stage === "requested" && <Button type="submit" name="decline" value="1" variant="destructive">Decline</Button>}
                    </div>
                  </form>
                </section>
              )}
              <section className="rounded-2xl border bg-card p-6">
                <h2 className="mb-6 font-semibold">Timeline</h2>
                <Timeline stage={c.stage} events={events} />
              </section>
            </>
          )}

          {tab === "chat" && c.stage !== "declined" && (
            <>
              <CareChat role="doctor" caseId={c.id} messages={c.chat_messages} needsDoctor={c.needs_doctor} />
              <details className="rounded-2xl border bg-card p-6" open={!c.doctor_brief}>
                <summary className="flex cursor-pointer select-none items-center gap-2 font-semibold">
                  <Sparkles className="size-4 text-primary" /> {c.doctor_brief ? "AI briefing (saved)" : "Brief the AI first"}
                </summary>
                <p className="mt-2 text-sm text-muted-foreground">What you did, and what is normal for this patient. The AI only answers from this.</p>
                <form action={saveBrief} className="mt-3 space-y-2">
                  <input type="hidden" name="case_id" value={c.id} />
                  <textarea name="brief" rows={3} defaultValue={c.doctor_brief || ""} className={`${inputCls} h-auto py-2`}
                    placeholder="e.g. Root canal, lower left molar. Mild pain for 2–3 days is normal." />
                  <Button type="submit" variant="outline" size="sm">Save</Button>
                </form>
              </details>
            </>
          )}

          {tab === "aftercare" && (
            <>
              {AFTERCARE_STAGES.includes(c.stage) ? (
                <section className="rounded-2xl border bg-card p-6">
                  <h2 className="flex items-center gap-2 font-semibold"><Sparkles className="size-4 text-primary" /> Aftercare message</h2>
                  <p className="text-sm text-muted-foreground">AI drafts it from your notes. You edit and send.</p>
                  <AftercareComposer caseId={c.id} phone={p.phone} />
                </section>
              ) : (
                <p className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground">Aftercare opens once treatment starts.</p>
              )}
              {messages.length > 0 && (
                <section className="rounded-2xl border bg-card p-6">
                  <h2 className="font-semibold">Sent</h2>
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
            </>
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
            <h2 className="mb-3 font-semibold">Booking</h2>
            <div className="space-y-2">
              <div className="flex justify-between"><span className="text-muted-foreground">Your fee</span><span className="font-medium">{money(c.clinic_cost, cur)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Patient&apos;s travel</span><span>{money(c.travel_cost, cur)}</span></div>
              {Number(c.savings) > 0 && c.home_country !== "Pakistan" && (
                <div className="flex justify-between font-medium text-primary"><span>Patient saves vs. home</span><span>{money(c.savings, cur)}</span></div>
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
