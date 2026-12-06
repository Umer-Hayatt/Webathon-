import Link from "next/link";
import { Search, Plane, Hotel, ShieldCheck } from "lucide-react";
import { getSession } from "@/lib/auth";
import { loadClinics } from "@/lib/clinics";
import { quote, money } from "@/lib/quote";
import { CONDITIONS, COUNTRY_NAMES, COUNTRIES, TREATMENT_NAMES } from "@/lib/data";
import { Button, buttonVariants } from "@/components/ui/button";
import { Stars, PageTitle, Field, inputCls } from "@/components/bits";
import { cn } from "@/lib/utils";

export default async function ClinicsPage({ searchParams }) {
  const sp = await searchParams;
  const { supabase, profile } = await getSession();
  const condition = sp.condition || "Missing tooth";
  const treatment = sp.treatment || CONDITIONS[condition] || "Dental Implant";
  const home = sp.home || profile?.home_country || "United Kingdom";
  const homeCity = sp.city ?? profile?.city ?? "";
  const dest = sp.dest || "any";
  const sort = sp.sort || "savings";

  let clinics = await loadClinics(supabase);
  if (dest === "pakistan") clinics = clinics.filter((c) => c.country === "Pakistan");
  if (dest === "abroad") clinics = clinics.filter((c) => c.country !== home);
  let rows = quote({ treatment, homeCountry: home, homeCity, clinics });
  if (sort === "rating") rows = rows.sort((a, b) => b.clinic.avg_rating - a.clinic.avg_rating);
  if (sort === "price") rows = rows.sort((a, b) => a.totalCost - b.totalCost);
  const homeCost = rows[0]?.homeCost;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageTitle title="Find the right clinic" subtitle="Tell us what's wrong. We'll compare the full trip cost against getting it done at home." />

      <form className="grid gap-4 rounded-2xl border bg-card p-5 md:grid-cols-6">
        <div className="md:col-span-2">
          <Field label="What's the problem?">
            <select name="condition" defaultValue={condition} className={inputCls}>
              {Object.keys(CONDITIONS).map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
        </div>
        <Field label="I live in">
          <select name="home" defaultValue={home} className={inputCls}>
            {COUNTRY_NAMES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="City"><input name="city" defaultValue={homeCity} className={inputCls} placeholder="optional" /></Field>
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
          </select>
        </Field>
        <div className="md:col-span-6 flex items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            Recommended treatment: <b className="text-foreground">{treatment}</b>
            {homeCost != null && <> · typical price in {home}: <b className="text-foreground">{money(homeCost)}</b></>}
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
                <Link href={`/clinics/${c.id}?treatment=${encodeURIComponent(treatment)}&home=${encodeURIComponent(home)}`} className="mt-1 block text-lg font-semibold hover:underline">{c.name}</Link>
                <div className="mt-1"><Stars value={c.avg_rating} count={c.review_count} /></div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {c.hygiene_badges.slice(0, 4).map((b) => (
                    <span key={b} className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs"><ShieldCheck className="size-3 text-primary" />{b}</span>
                  ))}
                </div>
                <div className="mt-4 grid max-w-lg grid-cols-3 gap-3 text-sm">
                  <Cost label="Treatment" value={money(r.clinicCost)} />
                  <Cost label={<><Plane className="inline size-3" /> Flight</>} value={money(r.flight)} />
                  <Cost label={<><Hotel className="inline size-3" /> Hotel · {r.nights} nights</>} value={money(r.hotel)} />
                </div>
              </div>
              <div className="flex flex-col items-end justify-between gap-3 md:min-w-56">
                <div className="text-right">
                  <div className="text-xs text-muted-foreground">Total trip</div>
                  <div className="text-2xl font-semibold">{money(r.totalCost)}</div>
                  <div className={cn("text-sm font-medium", r.savings >= 0 ? "text-primary" : "text-destructive")}>
                    {r.savings >= 0 ? `Save ${money(r.savings)} (${r.savingsPct}%)` : `${money(-r.savings)} more than home`}
                  </div>
                </div>
                <Link href={`/clinics/${c.id}?treatment=${encodeURIComponent(treatment)}&home=${encodeURIComponent(home)}`} className={buttonVariants()}>
                  View & book
                </Link>
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-6 text-xs text-muted-foreground">
        Home prices are estimated national averages. Flights are estimated return economy fares. Treatment: {TREATMENT_NAMES.includes(treatment) ? treatment : ""}.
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
