import Link from "next/link";
import { Search, Plane, Hotel, ShieldCheck, Bus, MapPin, Sparkles, AlertTriangle } from "lucide-react";
import { getSession } from "@/lib/auth";
import { loadClinics } from "@/lib/clinics";
import { quote, money, currencyFor, rs } from "@/lib/quote";
import { PK_CITY_NAMES } from "@/lib/pakistan";
import { LocateButton } from "@/components/locate-button";
import { VoiceTextarea } from "@/components/voice-textarea";
import { understandProblem } from "@/lib/ai";
import { redFlags } from "@/lib/triage";
import { CONDITIONS, COUNTRY_NAMES, COUNTRIES, TREATMENT_NAMES } from "@/lib/data";
import { Button, buttonVariants } from "@/components/ui/button";
import { Stars, PageTitle, Field, inputCls } from "@/components/bits";
import { cn } from "@/lib/utils";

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
      <PageTitle title="Find the right clinic" subtitle="Tell us what's wrong. We'll compare the full trip cost against getting it done at home." />

      <form className="grid gap-4 rounded-2xl border bg-card p-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-3">
          <span className="mb-1.5 block text-sm font-medium">What's the problem? <span className="font-normal text-muted-foreground">Type or speak, in Urdu or English</span></span>
          <VoiceTextarea name="problem" defaultValue={problem} rows={2} placeholder="e.g. نیچے والے دانت میں بہت درد ہے  ·  daant mein thanda pani lagta hai  ·  my front tooth is broken" />
        </div>
        <Field label="Treatment">
          <select name="treatment" defaultValue={picked} className={inputCls}>
            <option value="">Let AI decide</option>
            {TREATMENT_NAMES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="I live in">
          <select name="home" defaultValue={home} className={inputCls}>
            {COUNTRY_NAMES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="City / nearest town" hint={<LocateButton inputId="home-city" />}>
          <input id="home-city" name="city" list="pk-cities" defaultValue={homeCity} className={inputCls} placeholder="e.g. Jauharabad" />
          <datalist id="pk-cities">{PK_CITY_NAMES.map((c) => <option key={c} value={c} />)}</datalist>
        </Field>
        <Field label="Who is travelling?">
          <select name="people" defaultValue={people} className={inputCls}>
            <option value="1">Just me</option>
            <option value="2">Me + 1 companion</option>
            <option value="3">Me + 2 companions</option>
          </select>
        </Field>
        <Field label="Need to stay overnight?">
          <select name="stay" defaultValue={stay ? "1" : "0"} className={inputCls}>
            <option value="0">No, same-day return</option>
            <option value="1">Yes, add a hotel night</option>
          </select>
        </Field>
        <Field label="Clinics in">
          <select name="dest" defaultValue={dest} className={inputCls}>
            <option value="any">Anywhere</option>
            <option value="pakistan">Pakistan only</option>
            <option value="abroad">Outside my country</option>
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
        {flags.length > 0 && (
          <div className="sm:col-span-2 lg:col-span-4 flex items-start gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <span><b>This may be urgent ({flags.join(", ")}).</b> Please see the nearest dentist or hospital today. Don&apos;t wait for a long trip.</span>
          </div>
        )}
        {understood?.ai && (
          <div className="sm:col-span-2 lg:col-span-4 flex items-start gap-2 rounded-lg bg-primary/10 p-3 text-sm">
            <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>{understood.summary} <b>Likely treatment: {treatment}.</b> {understood.advice && <span dir="auto" className="block">{understood.advice}</span>}</span>
          </div>
        )}
        <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            Recommended treatment: <b className="text-foreground">{treatment}</b>{" "}
            (<Link href={`/smile?treatment=${encodeURIComponent(treatment)}`} className="font-medium text-primary hover:underline">See what changes</Link>)
            {homeCost != null && <> · typical price in {home}: <b className="text-foreground">{money(homeCost, cur)}</b></>}
          </p>
          <Button type="submit"><Search /> Compare</Button>
        </div>
      </form>

      <div className="mt-8 space-y-4">
        {rows.length === 0 && <p className="rounded-xl border bg-card p-8 text-center text-muted-foreground">No verified clinics match yet.</p>}
        {rows.map((r, i) => {
          const c = r.clinic;
          return (
            <div key={c.id} className="grid gap-6 rounded-2xl border bg-card p-6 md:grid-cols-[1fr_auto]">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {i === 0 && sort === "savings" && r.savings > 0 && <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">Best value</span>}
                  <span className="text-sm text-muted-foreground">{COUNTRIES[c.country]?.flag} {c.city}, {c.country}</span>
                </div>
                <Link href={`/clinics/${c.id}?treatment=${encodeURIComponent(treatment)}${trip}`} className="mt-1 block text-lg font-semibold hover:underline">{c.name}</Link>
                <div className="mt-1"><Stars value={c.avg_rating} count={c.review_count} /></div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {c.hygiene_badges.slice(0, 4).map((b) => (
                    <span key={b} className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs"><ShieldCheck className="size-3 text-primary" />{b}</span>
                  ))}
                </div>
                {r.pk ? (
                  <>
                    <p className="mt-3 flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="size-3.5" />
                      {r.pk.km === 0 ? "In your city" : `~${r.pk.km} km · ~${r.pk.hours} hrs by road from ${homeCity}`}
                    </p>
                    <div className="mt-2 grid max-w-lg grid-cols-3 gap-3 text-sm">
                      <Cost label="Treatment" value={money(r.clinicCost, cur)} />
                      <Cost label={<><Bus className="inline size-3" /> Fare · {r.pk.visits} visit{r.pk.visits > 1 ? "s" : ""} × {r.pk.people}</>} value={rs(r.pk.travel)} />
                      <Cost label={<><Hotel className="inline size-3" /> Stay · {r.pk.nights} night{r.pk.nights === 1 ? "" : "s"}</>} value={rs(r.pk.hotel)} />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{rs(r.pk.fare)} one-way per person{r.pk.known ? "" : " (approx.)"}</p>
                  </>
                ) : (
                  <div className="mt-4 grid max-w-lg grid-cols-3 gap-3 text-sm">
                    <Cost label="Treatment" value={money(r.clinicCost, cur)} />
                    <Cost label={<><Plane className="inline size-3" /> Flight</>} value={money(r.flight, cur)} />
                    <Cost label={<><Hotel className="inline size-3" /> Hotel · {r.nights} nights</>} value={money(r.hotel, cur)} />
                  </div>
                )}
              </div>
              <div className="flex flex-col items-end justify-between gap-3 md:min-w-56">
                <div className="text-right">
                  <div className="text-xs text-muted-foreground">Total trip</div>
                  <div className="text-2xl font-semibold">{money(r.totalCost, cur)}</div>
                  <div className={cn("text-sm font-medium", r.savings >= 0 ? "text-primary" : "text-destructive")}>
                    {r.savings >= 0 ? `Save ${money(r.savings, cur)} vs. average (${r.savingsPct}%)` : `${money(-r.savings, cur)} above average`}
                  </div>
                </div>
                <Link href={`/clinics/${c.id}?treatment=${encodeURIComponent(treatment)}${trip}`} className={buttonVariants()}>
                  View & book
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

function Cost({ label, value }) {
  return (
    <div className="rounded-lg bg-muted/60 px-3 py-2">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="font-medium">{value}</div>
    </div>
  );
}
