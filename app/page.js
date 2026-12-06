import Link from "next/link";
import { cookies } from "next/headers";
import { ArrowRight, Calculator, ShieldCheck, Sparkles, Route, Check, MapPin } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { getSession, homeFor } from "@/lib/auth";
import { loadClinics } from "@/lib/clinics";
import { COUNTRIES } from "@/lib/data";
import { Stars } from "@/components/bits";
import LandingExperience from "@/components/LandingExperience";
import { opening } from "@/config/experience";
import { SiteFooter } from "@/components/site-footer";
import { DotPattern } from "@/components/backgrounds/dot-pattern";
import { GridPattern } from "@/components/backgrounds/grid-pattern";

const STEPS = [
  { icon: Calculator, title: "True cost calculator", text: "Your home price against treatment, flights and hotel, for every verified clinic." },
  { icon: ShieldCheck, title: "Verified clinics", text: "Clinics list their hygiene standards and are approved before patients ever see them." },
  { icon: Route, title: "Live treatment timeline", text: "Consultation, treatment, recovery and follow-up, updated by your dentist as it happens." },
  { icon: Sparkles, title: "Personal aftercare", text: "Aftercare written from your dentist's own notes, ready to read once you're home." },
];

const CLINIC_PERKS = [
  "Listing on the comparison engine",
  "Case pipeline and transparency timeline",
  "AI aftercare with WhatsApp sharing",
  "Verified reviews and ratings",
];

/**
 * Landing page: the cinematic problem → solution story (client), followed by
 * the page sections below (server-rendered and passed in as children).
 */
export default async function Home() {
  // The story must render even if Supabase is unreachable or not configured
  // (e.g. local dev without .env.local): the data-driven bits just hide.
  let clinics = [];
  let dashboard = null;
  try {
    const { supabase, user, profile } = await getSession();
    clinics = (await loadClinics(supabase)).sort((a, b) => b.avg_rating - a.avg_rating).slice(0, 3);
    if (user) dashboard = { href: homeFor(profile?.role) };
  } catch {}

  // The intro plays once per browser session, and never for signed-in users.
  const introSeen = (await cookies()).get(opening.seenCookie)?.value === "1";
  const intro = !introSeen && !dashboard;

  return (
    <LandingExperience intro={intro} dashboard={dashboard}>
      {/* ── How it works ─────────────────────────────────────────── */}
      <section id="how" className="relative overflow-hidden bg-ivory py-24 md:py-32">
        <DotPattern fade="radial" gap={24} size={1.4} />
        <div className="relative mx-auto max-w-6xl px-4">
          <SectionHead
            eyebrow="How it works"
            title={<>Trust, built in at <Mark>every step.</Mark></>}
            text="From the first price comparison to the last aftercare note, everything you need to decide and feel safe is in one place."
          />
          <ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="group relative rounded-3xl border border-navy/10 bg-warm-white/90 p-6 shadow-[0_1px_0_rgba(15,29,51,0.03)] backdrop-blur-sm transition duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-soft)]">
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-2xl bg-teal-soft text-teal-deep"><Icon className="size-5" /></span>
                  <span className="text-sm font-semibold tabular-nums text-navy/25">0{i + 1}</span>
                </div>
                <h3 className="mt-6 text-lg font-semibold text-navy">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── The honest total ─────────────────────────────────────── */}
      <section className="relative overflow-hidden border-y border-navy/10 bg-warm-white py-24 md:py-32">
        <GridPattern fade="radial" squares={10} />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 md:grid-cols-2">
          <div>
            <SectionHead
              align="left"
              eyebrow="The honest total"
              title={<>See the whole trip, <Mark>not just the price tag.</Mark></>}
              text="Headline prices hide the flights and the hotel nights. Global Smile adds them up for every clinic, so the saving you see is the saving you get."
            />
            <Link href="/clinics" className={buttonVariants({ size: "lg", className: "mt-8 h-12 px-6 hover:bg-teal-deep" })}>
              Compare clinics <ArrowRight />
            </Link>
            <Link href="/smile" className="mt-4 flex w-fit items-center gap-1.5 text-sm font-semibold text-teal-deep hover:underline">
              Check your teeth from a photo <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="rounded-[28px] border border-navy/10 bg-ivory p-7 shadow-[var(--shadow-soft)]">
            <div className="flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="size-4 text-teal" /> Dental implant · patient in London</div>
            <div className="mt-6 space-y-3.5 text-[15px]">
              <Row label="Price in the UK" value="$3,240" />
              <Row label="Treatment in Islamabad" value="$650" />
              <Row label="Return flight + 5 hotel nights" value="$855" />
              <div className="border-t border-navy/10 pt-3.5"><Row label="Total trip" value="$1,505" bold /></div>
            </div>
            <div className="mt-6 flex items-end justify-between rounded-2xl bg-navy p-5 text-on-dark">
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne">You save</div>
                <div className="mt-1 text-3xl font-semibold tracking-tight">$1,735</div>
              </div>
              <div className="rounded-full bg-white/10 px-3 py-1 text-sm font-semibold">54%</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Top-rated clinics ────────────────────────────────────── */}
      {clinics.length > 0 && (
        <section id="top-clinics" className="relative overflow-hidden bg-ivory py-24 md:py-28">
          <DotPattern fade="top" gap={24} size={1.4} opacity={0.7} />
          <div className="relative mx-auto max-w-6xl px-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHead align="left" eyebrow="Verified clinics" title={<>Top-rated by <Mark>real patients.</Mark></>} />
              <Link href="/clinics" className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-deep hover:underline">
                See all clinics <ArrowRight className="size-4" />
              </Link>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {clinics.map((c) => (
                <Link key={c.id} href={`/clinics/${c.id}`} className="group rounded-3xl border border-navy/10 bg-warm-white p-6 transition duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-soft)]">
                  <div className="text-sm text-muted-foreground">{COUNTRIES[c.country]?.flag} {c.city}, {c.country}</div>
                  <div className="mt-1.5 text-lg font-semibold text-navy">{c.name}</div>
                  <div className="mt-3"><Stars value={c.avg_rating} count={c.review_count} /></div>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {c.hygiene_badges.slice(0, 3).map((b) => (
                      <span key={b} className="rounded-full bg-teal-soft/70 px-2.5 py-1 text-xs font-medium text-teal-deep">{b}</span>
                    ))}
                  </div>
                  <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-navy">
                    View clinic <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-1" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── For clinics ──────────────────────────────────────────── */}
      <section id="for-clinics" className="bg-ivory px-4 pb-24 md:pb-32">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[32px] bg-navy text-on-dark">
          <GridPattern
            fade="radial"
            squares={9}
            color="color-mix(in oklab, var(--on-dark) 8%, transparent)"
            accentColor="color-mix(in oklab, var(--champagne) 18%, transparent)"
          />
          <div className="relative grid items-center gap-10 p-8 md:grid-cols-2 md:p-14">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-champagne">For clinics</span>
              <h2 className="mt-4 text-3xl font-semibold leading-tight md:text-4xl">Turn international interest into booked cases.</h2>
              <p className="mt-4 leading-relaxed text-on-dark/75">
                Get in front of patients from the UK, the Gulf, North America and across Pakistan. Manage every case in one
                pipeline, send aftercare in one click, and build a rating from real, verified patients.
              </p>
            </div>
            <div className="md:pl-8">
              <ul className="space-y-3.5">
                {CLINIC_PERKS.map((t) => (
                  <li key={t} className="flex items-center gap-3">
                    <span className="grid size-6 place-items-center rounded-full bg-champagne/20 text-champagne"><Check className="size-3.5" /></span>
                    {t}
                  </li>
                ))}
              </ul>
              <Link href="/signup?role=doctor" className="mt-8 inline-flex h-12 items-center rounded-full bg-warm-white px-6 text-sm font-semibold text-navy transition-colors hover:bg-champagne-soft">
                Register your clinic · $49/month
              </Link>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </LandingExperience>
  );
}

function SectionHead({ eyebrow, title, text, align = "center" }) {
  const center = align === "center";
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-xl"}>
      <span className="inline-flex items-center gap-2 rounded-full border border-teal/20 bg-teal/10 px-3.5 py-1.5 text-xs font-semibold tracking-[0.06em] text-teal-deep">
        <span className="size-1.5 rounded-full bg-teal" /> {eyebrow}
      </span>
      <h2 className="mt-5 text-3xl font-semibold leading-[1.1] text-navy md:text-[44px]">{title}</h2>
      {text && <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">{text}</p>}
    </div>
  );
}

/** Highlighted phrase: teal with a champagne underline, like the story's highlights. */
function Mark({ children }) {
  return <em className="not-italic text-teal-deep underline decoration-champagne decoration-2 underline-offset-[0.18em]">{children}</em>;
}

function Row({ label, value, bold }) {
  return (
    <div className={`flex justify-between ${bold ? "text-lg font-semibold text-navy" : ""}`}>
      <span className={bold ? "" : "text-muted-foreground"}>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}
