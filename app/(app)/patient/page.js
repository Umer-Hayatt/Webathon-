import Link from "next/link";
import { ClipboardList, PiggyBank, CheckCircle2, ArrowRight, MapPin, CalendarClock, Lock, Sparkles, SearchX } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { money, currencyFor } from "@/lib/quote";
import { STAGES, STAGE_LABEL } from "@/lib/stages";
import { buttonVariants } from "@/components/ui/button";
import { ClinicMonogram } from "@/components/clinic-monogram";
import { cn } from "@/lib/utils";
import { formatAppointment } from "@/lib/slots";
import { PageTitle, Stat } from "@/components/bits";

export default async function PatientHome() {
  const { supabase, profile } = await requireRole("patient");
  const { data: cases } = await supabase
    .from("cases").select("*, clinics(name, city, country)").order("created_at", { ascending: false });
  const active = cases?.filter((c) => !["completed", "declined"].includes(c.stage)) || [];
  const live = cases?.filter((c) => c.stage !== "declined") || [];
  const saved = live.reduce((s, c) => s + Number(c.savings), 0);
  const total = live.reduce((s, c) => s + Number(c.total_cost), 0);
  const cur = currencyFor(profile.home_country);
  // Pakistani patients book inside Pakistan: show what they're paying (travel included), not a "saving".
  const moneyStat = profile.home_country === "Pakistan"
    ? { label: "Booked total (travel included)", value: money(total, cur) }
    : { label: "Total saved vs. home", value: saved > 0 ? money(saved, cur) : "No saving yet" };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageTitle title={`Hello, ${profile.full_name?.split(" ")[0] || "there"}`} subtitle={`Patient account · ${profile.home_country || ""}`}>
        <Link href="/clinics" className={buttonVariants({ className: "h-10 px-4" })}>Find a clinic <ArrowRight /></Link>
      </PageTitle>
      <div className="grid gap-4 md:grid-cols-3">
        <Stat label="Active treatments" value={active.length} icon={ClipboardList} />
        <Stat label="Completed" value={cases?.filter((c) => c.stage === "completed").length || 0} icon={CheckCircle2} i={1} />
        <Stat label={moneyStat.label} value={moneyStat.value} icon={PiggyBank} i={2} />
      </div>

      <h2 className="mt-10 mb-4 text-lg font-semibold">My treatments</h2>
      {!cases?.length && (
        <div className="gs-card p-10 text-center">
          <span className="gs-card-deco" aria-hidden="true" />
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-teal-soft text-teal-deep"><SearchX className="size-5" /></span>
          <p className="mt-4 text-muted-foreground">No treatments yet.</p>
          <Link href="/clinics" className={buttonVariants({ className: "mt-4 hover:bg-teal-deep" })}>Compare clinics</Link>
        </div>
      )}
      <div className="grid gap-5 md:grid-cols-2">
        {cases?.map((c, i) => (
          <CaseCard key={c.id} c={c} i={i} />
        ))}
      </div>
    </div>
  );
}

const PILL = {
  completed: { cls: "bg-teal-soft text-teal-deep", dot: "bg-teal" },
  declined: { cls: "bg-destructive/10 text-destructive", dot: "bg-destructive" },
  requested: { cls: "bg-champagne-soft text-[#8a6d33]", dot: "bg-champagne gs-dot-pulse" },
};

function CaseCard({ c, i }) {
  const cur = currencyFor(c.home_country);
  const declined = c.stage === "declined";
  const step = declined ? -1 : STAGES.indexOf(c.stage);
  const pill = PILL[c.stage] || { cls: "bg-navy text-warm-white", dot: "bg-champagne gs-dot-pulse" };
  const saves = Number(c.savings) >= 0;

  return (
    <Link href={`/patient/cases/${c.id}`} className="gs-card group flex flex-col p-5 md:p-6" style={{ "--i": i }}>
      <span className="gs-card-deco" aria-hidden="true" />

      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <ClinicMonogram id={c.clinic_id} name={c.clinics?.name} className="size-12 text-base" />
          <div className="min-w-0">
            <div className="truncate text-lg font-semibold tracking-tight text-navy">{c.treatment}</div>
            <div className="mt-0.5 flex items-center gap-1 truncate text-sm text-muted-foreground">
              <MapPin className="size-3.5 shrink-0 text-teal" />
              <span className="truncate">{c.clinics?.name} · {c.clinics?.city}, {c.clinics?.country}</span>
            </div>
          </div>
        </div>
        <span className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold", pill.cls)}>
          <span className={cn("size-1.5 rounded-full", pill.dot)} />
          {STAGE_LABEL[c.stage]}
        </span>
      </div>

      {/* treatment progress: one segment per stage */}
      {!declined && (
        <div className="mt-5">
          <div className="flex gap-1.5" aria-label={`Step ${step + 1} of ${STAGES.length}`}>
            {STAGES.map((s, k) => (
              <span
                key={s}
                className={cn(
                  "h-1.5 flex-1 rounded-full transition-colors duration-700",
                  k < step || c.stage === "completed" ? "bg-teal" : k === step ? "bg-champagne" : "bg-navy/10"
                )}
              />
            ))}
          </div>
          <div className="mt-1.5 text-xs text-muted-foreground">Step {step + 1} of {STAGES.length}</div>
        </div>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2.5 text-sm">
        <div className="rounded-2xl border border-navy/8 bg-ivory/80 px-3 py-2.5">
          <div className="flex items-center gap-1 text-xs text-muted-foreground"><Lock className="size-3 text-teal" /> Locked total</div>
          <div className="mt-0.5 font-semibold text-navy">{money(c.total_cost, cur)}</div>
        </div>
        <div className={cn("rounded-2xl px-3 py-2.5", saves ? "bg-navy text-on-dark" : "border border-navy/8 bg-ivory/80")}>
          <div className={cn("flex items-center gap-1 text-xs", saves ? "text-champagne" : "text-muted-foreground")}><Sparkles className="size-3" /> {saves ? "You save" : "Saving"}</div>
          <div className="mt-0.5 font-semibold">{saves ? money(c.savings, cur) : "None"}</div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-navy/8 pt-4 text-sm">
        {c.appointment_at ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-soft/70 px-2.5 py-1 text-xs font-semibold text-teal-deep">
            <CalendarClock className="size-3.5" /> {formatAppointment(c.appointment_at, c.clinics?.country)}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">No appointment yet</span>
        )}
        <span className="inline-flex items-center gap-1 font-semibold text-navy group-hover:text-teal-deep">
          Open timeline <ArrowRight className="gs-arrow size-4" />
        </span>
      </div>
    </Link>
  );
}
