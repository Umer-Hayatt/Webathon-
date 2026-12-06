import Link from "next/link";
import { ArrowRight, Calculator, ShieldCheck, Sparkles, Route, Check, MapPin, MousePointerClick, SlidersHorizontal, Camera, Rotate3d } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { getSession, homeFor } from "@/lib/auth";
import { loadClinics } from "@/lib/clinics";
import { COUNTRIES } from "@/lib/data";
import { Stars } from "@/components/bits";
import LandingExperience from "@/components/LandingExperience";
import { SiteFooter } from "@/components/site-footer";
import { DotPattern } from "@/components/backgrounds/dot-pattern";
import { GridPattern } from "@/components/backgrounds/grid-pattern";
import { SmileCompare } from "@/components/smile-compare";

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


  return (
    <LandingExperience dashboard={dashboard}>
      {/* ── How it works ─────────────────────────────────────────── */}
      <section id="how" className="relative overflow-hidden bg-ivory py-24 md:py-32">
        <DotPattern fade="radial" gap={24} size={1.4} />
        <div className="relative mx-auto max-w-6xl px-4">
          <SectionHead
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

      {/* ── Smile preview ────────────────────────────────────────── */}
      <section id="smile" className="relative overflow-hidden bg-navy-deep py-24 text-on-dark md:py-32">
        <GridPattern
          fade="radial"
          squares={10}
          color="color-mix(in oklab, var(--on-dark) 6%, transparent)"
          accentColor="color-mix(in oklab, var(--teal) 22%, transparent)"
        />
        <div className="pointer-events-none absolute -left-40 top-10 size-[520px] rounded-full bg-[radial-gradient(circle,rgba(76,138,135,0.28),transparent_65%)]" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-32 bottom-0 size-[480px] rounded-full bg-[radial-gradient(circle,rgba(200,169,107,0.2),transparent_65%)]" aria-hidden="true" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <h2 className="text-3xl font-semibold leading-[1.08] md:text-[52px]">
              See your new smile <span className="text-champagne">before you book.</span>
            </h2>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-on-dark/75 md:text-lg">
              Not sure what a veneer, an implant or braces will actually change? Smile preview shows you, on a 3D smile you can turn
              in your hand, before you spend anything or book a flight.
            </p>

            <ol className="mt-9 space-y-4">
              {[
                { icon: MousePointerClick, title: "Pick a treatment", text: "Whitening, braces, implants, veneers, crowns, root canal, gum care or a full smile makeover." },
                { icon: SlidersHorizontal, title: "Watch it change", text: "Press play or slide from before to after, and drag the smile to see it from every side." },
                { icon: Camera, title: "Not sure? Snap a photo", text: "AI points out what it can see and the treatment that fits, in English or اردو. Your photo isn't saved." },
              ].map(({ icon: Icon, title, text }, i) => (
                <li key={title} className="group flex gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm transition duration-500 hover:border-champagne/40 hover:bg-white/[0.07]">
                  <span className="relative grid size-11 shrink-0 place-items-center rounded-xl bg-champagne/15 text-champagne transition duration-500 group-hover:scale-110 group-hover:bg-champagne group-hover:text-navy">
                    <Icon className="size-5" />
                    <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-teal text-[10px] font-bold text-white">{i + 1}</span>
                  </span>
                  <div>
                    <div className="font-semibold">{title}</div>
                    <p className="mt-0.5 text-sm leading-relaxed text-on-dark/70">{text}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link href="/smile" className="group inline-flex h-12 items-center gap-2 rounded-full bg-champagne px-6 text-sm font-semibold text-navy shadow-[0_16px_34px_-14px_rgba(200,169,107,0.7)] transition hover:bg-champagne-soft">
                Try Smile preview <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <span className="text-xs text-on-dark/55">Free · no account needed · illustration, not a diagnosis</span>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-[40px] bg-[conic-gradient(from_180deg,rgba(76,138,135,0.35),rgba(200,169,107,0.35),rgba(76,138,135,0.35))] opacity-60 blur-2xl" aria-hidden="true" />
            <div className="relative select-none overflow-hidden rounded-[32px] border border-white/15 bg-gradient-to-b from-[#f3eee4] to-[#e6f0ee] p-5 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.6)] md:p-8">
              <SmileCompare />
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs font-medium text-navy/70">
                <span className="inline-flex items-center gap-1.5"><SlidersHorizontal className="size-3.5 text-teal" /> Drag to compare</span>
                <span className="inline-flex items-center gap-1.5"><Rotate3d className="size-3.5 text-teal" /> In 3D on the Smile preview page</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── The honest total ─────────────────────────────────────── */}
      <section className="relative overflow-hidden border-y border-navy/10 bg-warm-white py-24 md:py-32">
        <GridPattern fade="radial" squares={10} />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 md:grid-cols-2">
          <div>
            <SectionHead
              align="left"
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
              <SectionHead align="left" title={<>Top-rated by <Mark>real patients.</Mark></>} />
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
              <h2 className="text-3xl font-semibold leading-tight md:text-4xl">Turn international interest into booked cases.</h2>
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

function SectionHead({ title, text, align = "center" }) {
  const center = align === "center";
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-xl"}>
      <h2 className="text-3xl font-semibold leading-[1.1] text-navy md:text-[44px]">{title}</h2>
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
