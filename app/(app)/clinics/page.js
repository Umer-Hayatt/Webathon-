import Link from "next/link";
import { Search, Plane, Hotel, ShieldCheck, Bus, MapPin, Sparkles, AlertTriangle, ArrowRight, Stethoscope } from "lucide-react";
import { getSession } from "@/lib/auth";
import { loadClinics } from "@/lib/clinics";
import { quote, money, currencyFor, rs } from "@/lib/quote";
import { PK_CITY_NAMES } from "@/lib/pakistan";
import { LocateButton } from "@/components/locate-button";
import { VoiceTextarea } from "@/components/voice-textarea";
import { understandProblem } from "@/lib/ai";
import { redFlags } from "@/lib/triage";
import { CONDITIONS, COUNTRY_NAMES, COUNTRIES, TREATMENT_NAMES } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Stars, PageTitle, Field, inputCls } from "@/components/bits";
import { cn } from "@/lib/utils";
import { ClinicMonogram } from "@/components/clinic-monogram";

export default async function ClinicsPage({ searchParams }) {
  const sp = await searchParams;
  const { supabase, profile } = await getSession();
  const problem = String(sp.problem || "").trim();
  const picked = TREATMENT_NAMES.includes(sp.treatment) ? sp.treatment : "";
  let understood = null;
  let treatment = picked;
  if (!treatment && problem) {
    understood = await understandProblem(problem, TREATMENT_NAMES);
    treatment = understood.treatment;
  }
  if (!treatment) treatment = CONDITIONS[sp.condition] || "Dental Implant";
  const flags = redFlags(problem);
  const home = sp.home || profile?.home_country || "United Kingdom";
  const homeCity = sp.city ?? profile?.city ?? "";
  const domesticHome = home === "Pakistan";
  const dest = sp.dest || (domesticHome ? "pakistan" : "any");
  const sort = sp.sort || (domesticHome ? "price" : "savings");
  const people = Math.min(5, Math.max(1, Number(sp.people) || 1));
  const stay = sp.stay === "1";
  const cur = currencyFor(home);
  const trip = `&home=${encodeURIComponent(home)}&city=${encodeURIComponent(homeCity)}&people=${people}&stay=${stay ? 1 : 0}`;

  let clinics = await loadClinics(supabase);
  if (dest === "pakistan") clinics = clinics.filter((c) => c.country === "Pakistan");
  if (dest === "abroad") clinics = clinics.filter((c) => c.country !== home);
  let rows = quote({ treatment, homeCountry: home, homeCity, clinics, people, stay });
  if (sort === "rating") rows = rows.sort((a, b) => b.clinic.avg_rating - a.clinic.avg_rating);
  if (sort === "price") rows = rows.sort((a, b) => a.totalCost - b.totalCost);
  if (sort === "nearest") rows = rows.sort((a, b) => (a.pk?.km ?? 1e9) - (b.pk?.km ?? 1e9));
  const homeCost = rows[0]?.homeCost;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageTitle title="Find the right clinic" subtitle="Tell us the problem. We show the full cost, travel included." />

      <form className="space-y-5 rounded-2xl border bg-card p-5 md:p-7">
        <div>
          <span className="mb-2 block text-base font-semibold">What&apos;s wrong with your teeth?</span>
          <VoiceTextarea name="problem" defaultValue={problem} rows={2} placeholder="Type, or tap the mic and speak. e.g. daant mein dard hai" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="I live in">
            <select name="home" defaultValue={home} className={inputCls}>
              {COUNTRY_NAMES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="City or town" hint={<LocateButton inputId="home-city" />}>
            <input id="home-city" name="city" list="pk-cities" defaultValue={homeCity} className={inputCls} placeholder="e.g. Jauharabad" />
            <datalist id="pk-cities">{PK_CITY_NAMES.map((c) => <option key={c} value={c} />)}</datalist>
          </Field>
          {domesticHome && (
            <>
              <Field label="Who is going?">
                <select name="people" defaultValue={people} className={inputCls}>
                  <option value="1">Just me</option>
                  <option value="2">Me + 1 person</option>
                  <option value="3">Me + 2 people</option>
                </select>
              </Field>
              <Field label="Stay the night?">
                <select name="stay" defaultValue={stay ? "1" : "0"} className={inputCls}>
                  <option value="0">No, come back same day</option>
                  <option value="1">Yes, add a hotel</option>
                </select>
              </Field>
            </>
          )}
        </div>

        <details className="rounded-xl bg-muted/40 px-4 py-3 text-sm" open={!!picked}>
          <summary className="cursor-pointer select-none font-medium text-muted-foreground">More options</summary>
          <div className="grid gap-4 pt-4 sm:grid-cols-3">
            <Field label="Treatment">
              <select name="treatment" defaultValue={picked} className={inputCls}>
                <option value="">Let AI decide</option>
                {TREATMENT_NAMES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Clinics in">
              <select name="dest" defaultValue={dest} className={inputCls}>
                <option value="any">Anywhere</option>
                <option value="pakistan">Pakistan only</option>
                <option value="abroad">Abroad</option>
              </select>
            </Field>
            <Field label="Sort by">
              <select name="sort" defaultValue={sort} className={inputCls}>
                <option value="savings">Biggest saving</option>
                <option value="price">Lowest total</option>
                <option value="rating">Highest rated</option>
                {domesticHome && <option value="nearest">Nearest</option>}
              </select>
            </Field>
          </div>
        </details>

        {flags.length > 0 && (
          <div className="flex items-start gap-2 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <span><b>This may be urgent.</b> Please see the nearest dentist today.</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-5">
          <div>
            <div className="text-xs text-muted-foreground">{understood?.ai ? "AI suggests" : "Treatment"}</div>
            <div className="font-semibold">
              {treatment}{" "}
              <Link href={`/smile?treatment=${encodeURIComponent(treatment)}`} className="ml-1 text-sm font-medium text-primary hover:underline">See it in 3D</Link>
            </div>
            {understood?.advice && <p dir="auto" className="mt-1 max-w-xl text-sm text-muted-foreground">{understood.advice}</p>}
          </div>
          <Button type="submit" size="lg" className="h-11 px-6"><Search /> Compare clinics</Button>
        </div>
      </form>

      {rows.length > 0 && homeCost != null && (
        <p className="mt-8 text-sm text-muted-foreground">
          {rows.length} clinic{rows.length > 1 ? "s" : ""} · average price in {home}: <b className="text-foreground">{money(homeCost, cur)}</b>
        </p>
      )}

      <div className="mt-3 space-y-5">
        {rows.length === 0 && <p className="gs-card p-8 text-center text-muted-foreground">No verified clinics match yet.</p>}
        {rows.map((r, i) => {
          const c = r.clinic;
          return (
            <div key={c.id} className="gs-card grid gap-6 p-5 md:grid-cols-[1fr_auto] md:p-6" style={{ "--i": i }}>
              <span className="gs-card-deco" aria-hidden="true" />
              <div className="min-w-0">
                <div className="flex items-start gap-4">
                  <ClinicMonogram id={c.id} name={c.name} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {i === 0 && sort === "savings" && r.savings > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-champagne px-2.5 py-0.5 text-xs font-semibold text-navy">
                          <Sparkles className="size-3" /> Best value
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="size-3.5 text-teal" /> {COUNTRIES[c.country]?.flag} {c.city}, {c.country}
                      </span>
                    </div>
                    <Link href={`/clinics/${c.id}?treatment=${encodeURIComponent(treatment)}${trip}`} className="mt-1 block truncate text-xl font-semibold tracking-tight text-navy hover:text-teal-deep">{c.name}</Link>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <Stars value={c.avg_rating} count={c.review_count} />
                      {c.doctor_name && <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Stethoscope className="size-3 text-teal" />{c.doctor_name}</span>}
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {c.hygiene_badges.slice(0, 3).map((b) => (
                    <span key={b} className="inline-flex items-center gap-1 rounded-full bg-teal-soft/70 px-2.5 py-1 text-xs font-medium text-teal-deep"><ShieldCheck className="size-3" />{b}</span>
                  ))}
                </div>
                {r.pk ? (
                  <>
                    <p className="mt-4 flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="size-3.5" />
                      {r.pk.km === 0 ? "In your city" : `${r.pk.km} km · ${r.pk.hours} hrs · ${rs(r.pk.fare)} each way`}
                    </p>
                    <div className="mt-2 grid max-w-xl grid-cols-3 gap-2.5 text-sm">
                      <Cost icon={Stethoscope} label="Treatment" value={money(r.clinicCost, cur)} />
                      <Cost icon={Bus} label={`Travel · ${r.pk.visits} trip${r.pk.visits > 1 ? "s" : ""}`} value={rs(r.pk.travel)} />
                      <Cost icon={Hotel} label="Hotel" value={r.pk.nights ? rs(r.pk.hotel) : "None"} />
                    </div>
                  </>
                ) : (
                  <div className="mt-4 grid max-w-xl grid-cols-3 gap-2.5 text-sm">
                    <Cost icon={Stethoscope} label="Treatment" value={money(r.clinicCost, cur)} />
                    <Cost icon={Plane} label="Flight" value={money(r.flight, cur)} />
                    <Cost icon={Hotel} label={`Hotel · ${r.nights} nights`} value={money(r.hotel, cur)} />
                  </div>
                )}
              </div>
              <div className="relative flex flex-col justify-between gap-4 overflow-hidden rounded-3xl bg-navy p-5 text-on-dark md:min-w-60">
                <span className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full border border-champagne/25" aria-hidden="true" />
                <span className="pointer-events-none absolute -right-4 -top-4 size-20 rounded-full border border-champagne/20" aria-hidden="true" />
                <div className="relative">
                  <div className="text-xs font-semibold uppercase tracking-[0.14em] text-champagne">Total trip</div>
                  <div className="mt-1 text-3xl font-semibold tracking-tight">{money(r.totalCost, cur)}</div>
                  <div className={cn("mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold", r.savings >= 0 ? "bg-teal/25 text-teal-soft" : "bg-destructive/25 text-red-100")}>
                    {r.savings >= 0 ? `Save ${money(r.savings, cur)}` : `${money(-r.savings, cur)} more`}
                  </div>
                </div>
                <Link href={`/clinics/${c.id}?treatment=${encodeURIComponent(treatment)}${trip}`} className="relative inline-flex h-11 items-center justify-center gap-2 rounded-full bg-warm-white px-5 text-sm font-semibold text-navy transition hover:bg-champagne-soft">
                  View & book <ArrowRight className="gs-arrow size-4" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-6 text-xs text-muted-foreground">
        Home prices are estimated national averages. In Pakistan, fares are road estimates (coach/wagon, return) for every visit the treatment usually needs; flights abroad are estimated return economy fares. Treatment: {TREATMENT_NAMES.includes(treatment) ? treatment : ""}.
      </p>
    </div>
  );
}

function Cost({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl border border-navy/8 bg-ivory/80 px-3 py-2.5">
      <div className="flex items-start gap-1 text-xs text-muted-foreground">
        {Icon && <Icon className="mt-px size-3 shrink-0 text-teal" />}
        <span className="leading-tight">{label}</span>
      </div>
      <div className="mt-0.5 font-semibold text-navy">{value}</div>
    </div>
  );
}
