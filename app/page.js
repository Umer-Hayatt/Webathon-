import Link from "next/link";
import { ArrowRight, Calculator, ShieldCheck, Sparkles, Star, Plane, Building2, Route } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { loadClinics } from "@/lib/clinics";
import { COUNTRIES } from "@/lib/data";
import { Stars } from "@/components/bits";

export default async function Home() {
  const supabase = await createClient();
  const clinics = (await loadClinics(supabase)).sort((a, b) => b.avg_rating - a.avg_rating).slice(0, 3);

  return (
    <div>
      <section className="border-b bg-gradient-to-b from-primary/10 via-background to-background">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 md:grid-cols-2 md:py-28">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-xs text-muted-foreground">
              <Plane className="size-3.5" /> Pakistan ⇄ the world · dental care without surprises
            </span>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight md:text-5xl">
              World-class dental care. <span className="text-primary">Honest total price.</span> Every step visible.
            </h1>
            <p className="mt-5 text-lg text-muted-foreground">
              Tell us what's wrong. We compare verified clinics in Pakistan and abroad, including flights and hotel,
              then let you follow your treatment live and get personalised aftercare when you're home.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/clinics" className={buttonVariants({ size: "lg", className: "h-11 px-5" })}>
                Compare clinics <ArrowRight />
              </Link>
              <Link href="/signup?role=doctor" className={buttonVariants({ size: "lg", variant: "outline", className: "h-11 px-5" })}>
                Register your clinic
              </Link>
            </div>
          </div>
          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <div className="text-sm text-muted-foreground">Example: dental implant for a patient in London</div>
            <div className="mt-4 space-y-3 text-sm">
              <Row label="Price in the UK" value="$3,240" />
              <Row label="Treatment in Islamabad" value="$650" />
              <Row label="Return flight + 5 hotel nights" value="$855" />
              <div className="border-t pt-3"><Row label="Total trip" value="$1,505" bold /></div>
            </div>
            <div className="mt-5 rounded-xl bg-primary/10 p-4 text-center">
              <div className="text-sm text-muted-foreground">You save</div>
              <div className="text-3xl font-semibold text-primary">$1,735 · 54%</div>
            </div>
          </div>
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="text-center text-3xl font-semibold tracking-tight">How Global Smile builds trust</h2>
        <div className="mt-12 grid gap-6 md:grid-cols-4">
          <Feature icon={Calculator} title="True cost calculator" text="Home price vs. treatment + flights + hotel, for every verified clinic." />
          <Feature icon={ShieldCheck} title="Verified clinics" text="Clinics register, list hygiene standards and are approved before patients see them." />
          <Feature icon={Route} title="Live treatment timeline" text="Consultation → treatment → recovery → follow-up, updated by your dentist." />
          <Feature icon={Sparkles} title="AI aftercare" text="Personalised aftercare written from your dentist's notes, also sent via WhatsApp." />
        </div>
      </section>

      {clinics.length > 0 && (
        <section className="border-y bg-background">
          <div className="mx-auto max-w-6xl px-4 py-16">
            <div className="flex items-end justify-between">
              <h2 className="text-2xl font-semibold tracking-tight">Top-rated clinics</h2>
              <Link href="/clinics" className={buttonVariants({ variant: "link" })}>See all <ArrowRight /></Link>
            </div>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {clinics.map((c) => (
                <Link key={c.id} href={`/clinics/${c.id}`} className="rounded-xl border bg-card p-5 transition hover:shadow-md">
                  <div className="text-sm text-muted-foreground">{COUNTRIES[c.country]?.flag} {c.city}, {c.country}</div>
                  <div className="mt-1 font-semibold">{c.name}</div>
                  <div className="mt-2"><Stars value={c.avg_rating} count={c.review_count} /></div>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {c.hygiene_badges.slice(0, 3).map((b) => (
                      <span key={b} className="rounded-full bg-muted px-2 py-0.5 text-xs">{b}</span>
                    ))}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="clinics" className="mx-auto max-w-6xl px-4 py-20">
        <div className="grid items-center gap-10 rounded-2xl bg-primary p-10 text-primary-foreground md:grid-cols-2">
          <div>
            <Building2 className="size-8" />
            <h2 className="mt-4 text-3xl font-semibold">For clinics: turn international interest into booked cases</h2>
            <p className="mt-3 opacity-90">
              Get listed in front of patients from the UK, Gulf, North America and across Pakistan. Manage every case in one pipeline,
              send AI aftercare in one click, and build a public star rating from real, verified patients.
            </p>
          </div>
          <div className="space-y-3 md:pl-10">
            {["Listing on the comparison engine", "Case pipeline & transparency timeline", "AI aftercare + WhatsApp", "Verified reviews & ratings"].map((t) => (
              <div key={t} className="flex items-center gap-2"><Star className="size-4 fill-current" /> {t}</div>
            ))}
            <Link href="/signup?role=doctor" className={buttonVariants({ variant: "secondary", size: "lg", className: "mt-4 h-11 px-5" })}>
              Register your clinic: $49/month
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function Row({ label, value, bold }) {
  return (
    <div className={`flex justify-between ${bold ? "font-semibold" : ""}`}>
      <span className={bold ? "" : "text-muted-foreground"}>{label}</span><span>{value}</span>
    </div>
  );
}

function Feature({ icon: Icon, title, text }) {
  return (
    <div className="rounded-xl border bg-card p-6">
      <span className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary"><Icon className="size-5" /></span>
      <h3 className="mt-4 font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{text}</p>
    </div>
  );
}
