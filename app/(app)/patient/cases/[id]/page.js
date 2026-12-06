import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { money, currencyFor } from "@/lib/quote";
import { STAGE_LABEL, stageVariant } from "@/lib/stages";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Flash, Timeline, Stars, Field, inputCls } from "@/components/bits";
import { formatAppointment } from "@/lib/slots";
import { submitReview } from "@/app/actions";
import { CareChat } from "@/components/care-chat";

export default async function PatientCase({ params, searchParams }) {
  const { id } = await params;
  const sp = await searchParams;
  const { supabase } = await requireRole("patient");
  const { data: c } = await supabase
    .from("cases")
    .select("*, clinics(id, name, city, country, phone, hygiene_badges, doctor_name), case_events(*), messages(*), reviews(*), chat_messages(*)")
    .eq("id", id).single();
  if (!c) notFound();
  const events = [...c.case_events].sort((a, b) => a.created_at.localeCompare(b.created_at));
  const messages = [...c.messages].sort((a, b) => b.created_at.localeCompare(a.created_at));
  const review = Array.isArray(c.reviews) ? c.reviews[0] : c.reviews;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link href="/patient" className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> My treatments</Link>
      <Flash sp={sp} />
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{c.treatment}</h1>
          <p className="text-muted-foreground">{c.clinics.name} · {c.clinics.city}, {c.clinics.country}{c.clinics.doctor_name && ` · ${c.clinics.doctor_name}`}</p>
        </div>
        <Badge variant={stageVariant(c.stage)} className="h-7 px-3 text-sm">{STAGE_LABEL[c.stage]}</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="rounded-2xl border bg-card p-6">
            <h2 className="mb-6 font-semibold">Treatment timeline</h2>
            <Timeline stage={c.stage} events={events} />
          </section>

          {c.stage !== "declined" && (
            <CareChat role="patient" caseId={c.id} messages={c.chat_messages} needsDoctor={c.needs_doctor} doctorName={c.clinics?.doctor_name} />
          )}

          <section className="rounded-2xl border bg-card p-6">
            <h2 className="flex items-center gap-2 font-semibold"><Mail className="size-4" /> Aftercare inbox</h2>
            {!messages.length && <p className="mt-3 text-sm text-muted-foreground">Your dentist will send aftercare instructions here after treatment.</p>}
            <div className="mt-4 space-y-4">
              {messages.map((m) => (
                <div key={m.id} className="rounded-xl border bg-muted/40 p-4">
                  <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                    <span>From {c.clinics.name}</span>
                    <span className="flex items-center gap-2">
                      {m.ai_generated && <span className="inline-flex items-center gap-1 text-primary"><Sparkles className="size-3" /> AI-personalised</span>}
                      {new Date(m.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
                    </span>
                  </div>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">{m.body}</p>
                </div>
              ))}
            </div>
          </section>

          {c.stage === "completed" && (
            <section className="rounded-2xl border bg-card p-6">
              <h2 className="font-semibold">Rate your experience</h2>
              {review ? (
                <div className="mt-3"><Stars value={review.rating} /><p className="mt-1 text-sm">{review.comment}</p></div>
              ) : (
                <form action={submitReview} className="mt-4 space-y-3">
                  <input type="hidden" name="case_id" value={c.id} />
                  <input type="hidden" name="clinic_id" value={c.clinics.id} />
                  <div className="flex gap-2">
                    {[5, 4, 3, 2, 1].map((n) => (
                      <label key={n} className="cursor-pointer rounded-lg border px-3 py-2 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary/10">
                        <input type="radio" name="rating" value={n} required defaultChecked={n === 5} className="sr-only" /> {n} ★
                      </label>
                    ))}
                  </div>
                  <Field label="Your review"><textarea name="comment" rows={3} className={`${inputCls} h-auto py-2`} placeholder="How was the care, hygiene and communication?" /></Field>
                  <Button type="submit">Publish review</Button>
                </form>
              )}
            </section>
          )}
        </div>

        <aside className="space-y-6">
          <section className="rounded-2xl border bg-card p-6 text-sm">
            <h2 className="mb-4 font-semibold">Your locked quote</h2>
            {c.appointment_at && (
              <div className="mb-4 rounded-lg bg-primary/10 p-3">
                <div className="text-xs text-muted-foreground">Appointment</div>
                <div className="font-semibold">{formatAppointment(c.appointment_at, c.clinics?.country)}</div>
                {c.trip?.hours > 0 && <div className="text-xs text-muted-foreground">Leave {c.trip.from} about {Math.ceil(c.trip.hours + 0.5)} hrs before (~{c.trip.km} km by road).</div>}
              </div>
            )}
            <div className="space-y-2">
              <Row l={`Price in ${c.home_country}`} v={money(c.home_cost, currencyFor(c.home_country))} />
              <Row l="Treatment" v={money(c.clinic_cost, currencyFor(c.home_country))} />
              <Row l={c.trip ? `Fares + stay (${c.trip.visits} visits × ${c.trip.people})` : "Flights + hotel"} v={money(c.travel_cost, currencyFor(c.home_country))} />
              <div className="border-t pt-2 font-semibold"><Row l="Total" v={money(c.total_cost, currencyFor(c.home_country))} /></div>
              <div className="rounded-lg bg-primary/10 p-2 text-center font-medium text-primary">{Number(c.savings) >= 0 ? `Saving ${money(c.savings, currencyFor(c.home_country))}` : "Above home price"}</div>
            </div>
          </section>
          <section className="rounded-2xl border bg-card p-6">
            <h2 className="mb-3 font-semibold">Clinic standards</h2>
            <div className="space-y-2">
              {c.clinics.hygiene_badges.map((b) => <div key={b} className="flex items-center gap-2 text-sm"><ShieldCheck className="size-4 text-primary" />{b}</div>)}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

function Row({ l, v }) {
  return <div className="flex justify-between"><span className="text-muted-foreground">{l}</span><span>{v}</span></div>;
}
