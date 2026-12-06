import { notFound } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, MapPin, Phone, Stethoscope, Receipt, MessageSquareQuote, Calculator, BadgeCheck, Sparkles } from "lucide-react";
import { ClinicMonogram } from "@/components/clinic-monogram";
import { getSession } from "@/lib/auth";
import { loadClinics } from "@/lib/clinics";
import { quote, money, currencyFor, rs } from "@/lib/quote";
import { COUNTRIES, COUNTRY_NAMES, TREATMENT_NAMES } from "@/lib/data";
import { Button, buttonVariants } from "@/components/ui/button";
import { Stars, Flash, Field, CardHead, inputCls } from "@/components/bits";
import { bookCase } from "@/app/actions";
import { buildSlots } from "@/lib/slots";
import { SlotPicker } from "@/components/slot-picker";

export default async function ClinicPage({ params, searchParams }) {
  const { id } = await params;
  const sp = await searchParams;
  const { supabase, user, profile } = await getSession();
  const [clinic] = await loadClinics(supabase, { ids: [id] });
  if (!clinic) notFound();

  const home = sp.home || profile?.home_country || "United Kingdom";
  const offered = TREATMENT_NAMES.filter((t) => clinic.prices[t] != null);
  const treatment = offered.includes(sp.treatment) ? sp.treatment : offered[0];
  const homeCity = sp.city ?? profile?.city ?? "";
  const people = Math.min(5, Math.max(1, Number(sp.people) || 1));
  const stay = sp.stay === "1";
  const cur = currencyFor(home);
  const [q] = quote({ treatment, homeCountry: home, homeCity, clinics: [clinic], people, stay });
  const step = Number(clinic.slot_minutes) || 30;
  const earliestMinutes = q?.pk && !stay && q.pk.hours > 0 ? Math.ceil((q.pk.hours * 60) / step) * step : 0;
  const now = new Date();
  const { data: taken } = await supabase.rpc("clinic_taken_slots", {
    p_clinic: id, p_from: now.toISOString(), p_to: new Date(now.getTime() + 21 * 864e5).toISOString(),
  });
  const days = buildSlots({ clinic, taken: taken || [], days: 7, now, earliestMinutes });
  const { data: reviews } = await supabase
    .from("reviews").select("rating, comment, created_at").eq("clinic_id", id).order("created_at", { ascending: false }).limit(10);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Flash sp={sp} />
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <div className="gs-card gs-card-flat p-6 md:p-7">
            <span className="gs-card-deco" aria-hidden="true" />
            <div className="flex items-start gap-4">
              <ClinicMonogram id={clinic.id} name={clinic.name} className="size-16 text-xl" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                  <span>{COUNTRIES[clinic.country]?.flag} {clinic.country}</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-teal-soft px-2 py-0.5 text-xs font-semibold text-teal-deep"><BadgeCheck className="size-3.5" /> Verified</span>
                </div>
                <h1 className="mt-1 text-3xl font-semibold tracking-tight text-navy">{clinic.name}</h1>
                <div className="mt-2"><Stars value={clinic.avg_rating} count={clinic.review_count} size="size-5" /></div>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2 text-sm text-navy/80">
              <span className="flex items-center gap-1.5 rounded-full border border-navy/10 bg-ivory/70 px-3 py-1"><MapPin className="size-4 text-teal" />{clinic.city}</span>
              {clinic.doctor_name && <span className="flex items-center gap-1.5 rounded-full border border-navy/10 bg-ivory/70 px-3 py-1"><Stethoscope className="size-4 text-teal" />{clinic.doctor_name} · {clinic.years_experience} yrs</span>}
              {clinic.phone && <span className="flex items-center gap-1.5 rounded-full border border-navy/10 bg-ivory/70 px-3 py-1"><Phone className="size-4 text-teal" />{clinic.phone}</span>}
            </div>
            {clinic.description && <p className="mt-4 leading-relaxed">{clinic.description}</p>}
          </div>

          <div className="gs-card gs-card-flat p-6" style={{ "--i": 1 }}>
            <span className="gs-card-deco" aria-hidden="true" />
            <CardHead icon={ShieldCheck} title="Hygiene & safety standards" />
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {clinic.hygiene_badges.map((b) => (
                <div key={b} className="flex items-center gap-2 rounded-2xl border border-teal/20 bg-teal-soft/50 px-3.5 py-2.5 text-sm font-medium text-teal-deep"><ShieldCheck className="size-4 shrink-0" />{b}</div>
              ))}
            </div>
          </div>

          <div className="gs-card gs-card-flat p-6" style={{ "--i": 2 }}>
            <span className="gs-card-deco" aria-hidden="true" />
            <CardHead icon={Receipt} tone="champagne" title="Treatment prices" />
            <div className="mt-4 divide-y divide-navy/8 text-sm">
              {offered.map((t) => (
                <div key={t} className="flex justify-between py-2.5"><span>{t}</span><span className="font-semibold text-navy">{money(clinic.prices[t], cur)}</span></div>
              ))}
            </div>
          </div>

          <div className="gs-card gs-card-flat p-6" style={{ "--i": 3 }}>
            <span className="gs-card-deco" aria-hidden="true" />
            <CardHead icon={MessageSquareQuote} title="Verified patient reviews" />
            {!reviews?.length && <p className="mt-3 text-sm text-muted-foreground">No reviews yet. Reviews can only be left after a completed treatment.</p>}
            <div className="mt-4 space-y-4">
              {reviews?.map((r, i) => (
                <div key={i} className="rounded-2xl border border-navy/8 bg-ivory/70 p-4">
                  <Stars value={r.rating} />
                  <p className="mt-1 text-sm">{r.comment}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Verified patient · {new Date(r.created_at).toLocaleDateString("en-GB")}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="gs-card gs-card-flat h-fit p-6 lg:sticky lg:top-24" style={{ "--i": 1 }}>
          <span className="gs-card-deco" aria-hidden="true" />
          <CardHead icon={Calculator} title="Get your quote & book" />
          <Link href={`/smile?treatment=${encodeURIComponent(treatment)}`} className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-teal-deep hover:underline">
            <Sparkles className="size-3.5" /> Preview this treatment in 3D →
          </Link>
          <form className="mt-4 grid grid-cols-2 gap-3">
            <Field label="Treatment">
              <select name="treatment" defaultValue={treatment} className={inputCls}>
                {offered.map((t) => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="I live in">
              <select name="home" defaultValue={home} className={inputCls}>
                {COUNTRY_NAMES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <input type="hidden" name="city" value={homeCity} />
            <input type="hidden" name="people" value={people} />
            <input type="hidden" name="stay" value={stay ? 1 : 0} />
            <Button type="submit" variant="outline" className="col-span-2">Update quote</Button>
          </form>
          {q && (
            <div className="mt-5 space-y-2 text-sm">
              <Line label={`Average price in ${home}`} value={money(q.homeCost, cur)} />
              <Line label="Treatment here" value={money(q.clinicCost, cur)} />
              {q.pk ? (
                <>
                  <Line label={`Fare ${homeCity} ⇄ ${clinic.city} · ${q.pk.visits} visit${q.pk.visits > 1 ? "s" : ""} × ${q.pk.people}`} value={rs(q.pk.travel)} />
                  <Line label={`Stay · ${q.pk.nights} night${q.pk.nights === 1 ? "" : "s"}`} value={rs(q.pk.hotel)} />
                  <p className="text-xs text-muted-foreground">~{q.pk.km} km · ~{q.pk.hours} hrs · {rs(q.pk.fare)} one-way per person{q.pk.known ? "" : " (approx.)"}</p>
                </>
              ) : (
                <>
                  <Line label="Return flight (est.)" value={money(q.flight, cur)} />
                  <Line label={`Hotel · ${q.nights} nights`} value={money(q.hotel, cur)} />
                </>
              )}
              <div className="border-t pt-2"><Line label="Total trip" value={money(q.totalCost, cur)} bold /></div>
              <div className={`rounded-2xl p-3 text-center font-semibold ${q.savings >= 0 ? "bg-navy text-champagne" : "bg-destructive/10 text-destructive"}`}>
                {q.savings >= 0 ? `You save ${money(q.savings, cur)} (${q.savingsPct}%)` : `${money(-q.savings, cur)} more than the average`}
              </div>
            </div>
          )}
          {profile?.role !== "patient" && (
            <div className="mt-5">
              <div className="mb-2 text-sm font-medium">Free times</div>
              <SlotPicker days={days} readOnly />
            </div>
          )}
          {!user && (
            <Link href={`/login?next=/clinics/${id}`} className={buttonVariants({ className: "mt-5 h-10 w-full" })}>Log in to book</Link>
          )}
          {profile?.role === "patient" && q && (
            <form action={bookCase} className="mt-5 space-y-3">
              <input type="hidden" name="clinic_id" value={id} />
              <input type="hidden" name="treatment" value={treatment} />
              <input type="hidden" name="home_country" value={home} />
              <input type="hidden" name="city" value={homeCity} />
              <input type="hidden" name="people" value={people} />
              <input type="hidden" name="stay" value={stay ? 1 : 0} />
              <div>
                <div className="mb-2 text-sm font-medium">Pick a time</div>
                <SlotPicker days={days} />
                {earliestMinutes > 0 && <p className="mt-1 text-xs text-muted-foreground">Early slots are hidden so you can reach {clinic.city} from {homeCity} in time.</p>}
              </div>
              <Field label="Message to the clinic">
                <textarea name="note" rows={3} className={`${inputCls} h-auto py-2`} placeholder="Symptoms, preferred travel dates…" />
              </Field>
              <Button type="submit" className="h-10 w-full">Book appointment</Button>
              <p className="text-xs text-muted-foreground">Your quote is locked when you book.</p>
            </form>
          )}
          {user && profile?.role !== "patient" && <p className="mt-5 text-sm text-muted-foreground">Log in with a patient account to book.</p>}
        </aside>
      </div>
    </div>
  );
}

function Line({ label, value, bold }) {
  return (
    <div className={`flex justify-between ${bold ? "text-base font-semibold" : ""}`}>
      <span className={bold ? "" : "text-muted-foreground"}>{label}</span><span>{value}</span>
    </div>
  );
}
