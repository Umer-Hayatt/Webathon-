import Link from "next/link";
import { Inbox, Activity, CheckCircle2, Star, Clock, ArrowRight, CalendarClock, MapPin, Wallet, Stethoscope, SearchX, BellRing } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { money, currencyFor } from "@/lib/quote";
import { STAGES, STAGE_LABEL } from "@/lib/stages";
import { buttonVariants } from "@/components/ui/button";
import { PageTitle, Stat, Stars } from "@/components/bits";
import { ClinicMonogram } from "@/components/clinic-monogram";
import { formatAppointment } from "@/lib/slots";
import { cn } from "@/lib/utils";

export default async function DoctorHome({ searchParams }) {
  const sp = await searchParams;
  const { supabase, user } = await requireRole("doctor");
  const { data: clinic } = await supabase.from("clinics").select("*").eq("owner_id", user.id).maybeSingle();

  if (!clinic) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20">
        <div className="gs-card p-10 text-center">
          <span className="gs-card-deco" aria-hidden="true" />
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-teal-soft text-teal-deep"><Stethoscope className="size-6" /></span>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight text-navy">Register your clinic</h1>
          <p className="mt-2 text-muted-foreground">Add your clinic details, prices and hygiene standards to start receiving patients.</p>
          <Link href="/doctor/clinic" className={buttonVariants({ className: "mt-6 h-10 px-5 hover:bg-teal-deep" })}>Register clinic <ArrowRight /></Link>
        </div>
      </div>
    );
  }

  const [{ data: cases }, { data: stats }] = await Promise.all([
    supabase.from("cases").select("*, profiles!cases_patient_id_fkey(full_name, home_country)").eq("clinic_id", clinic.id).order("created_at", { ascending: false }),
    supabase.from("clinic_stats").select("*").eq("clinic_id", clinic.id).maybeSingle(),
  ]);
  const filter = sp.stage || "all";
  const list = (cases || []).filter((c) => filter === "all" || c.stage === filter);
  const count = (s) => (cases || []).filter((c) => c.stage === s).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageTitle title={clinic.name} subtitle={`${clinic.city}, ${clinic.country} · Clinic dashboard`}>
        {clinic.status !== "approved" && (
          <span className={cn("flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm", clinic.status === "pending" ? "border-champagne/50 bg-champagne-soft text-[#8a6d33]" : "border-destructive/30 bg-destructive/5 text-destructive")}>
            <Clock className="size-4" /> {clinic.status === "pending" ? "Awaiting admin verification. You're not visible to patients yet." : "Registration rejected"}
          </span>
        )}
      </PageTitle>

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
        <Stat label="New requests" value={count("requested")} icon={Inbox} />
        <Stat label="In progress" value={["consultation", "treatment", "recovery", "follow_up"].reduce((s, x) => s + count(x), 0)} icon={Activity} i={1} />
        <Stat label="Completed" value={count("completed")} icon={CheckCircle2} i={2} />
        <div className="gs-card p-5" style={{ "--i": 3 }}>
          <span className="gs-card-deco" aria-hidden="true" />
          <div className="flex items-center justify-between text-sm font-medium text-muted-foreground">
            Rating
            <span className="grid size-9 place-items-center rounded-xl bg-champagne-soft text-[#8a6d33]"><Star className="size-4" /></span>
          </div>
          <div className="mt-4"><Stars value={stats?.avg_rating || 0} count={Number(stats?.review_count || 0)} /></div>
        </div>
      </div>

      <div className="mt-10 mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-navy">Patients</h2>
        <div className="flex flex-wrap gap-2">
          {["all", ...STAGES].map((s) => (
            <Link key={s} href={s === "all" ? "/doctor" : `/doctor?stage=${s}`}
              className={cn("rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors", filter === s ? "border-navy bg-navy text-on-dark" : "border-navy/10 bg-card text-navy/80 hover:border-teal/40 hover:bg-teal-soft/50")}>
              {s === "all" ? "All" : STAGE_LABEL[s]} {s !== "all" && <span className="opacity-60">({count(s)})</span>}
            </Link>
          ))}
        </div>
      </div>

      {!list.length && (
        <div className="gs-card p-10 text-center">
          <span className="gs-card-deco" aria-hidden="true" />
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-teal-soft text-teal-deep"><SearchX className="size-5" /></span>
          <p className="mt-4 text-muted-foreground">No cases here yet.</p>
        </div>
      )}
      <div className="grid gap-5 md:grid-cols-2">
        {list.map((c, i) => (
          <CaseCard key={c.id} c={c} i={i} country={clinic.country} />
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

function CaseCard({ c, i, country }) {
  const declined = c.stage === "declined";
  const step = declined ? -1 : STAGES.indexOf(c.stage);
  const pill = PILL[c.stage] || { cls: "bg-navy text-warm-white", dot: "bg-champagne gs-dot-pulse" };
  const isNew = c.stage === "requested";
  const name = c.profiles?.full_name || "Patient";

  return (
    <Link href={`/doctor/cases/${c.id}`} className={cn("gs-card group flex flex-col p-5 md:p-6", isNew && "ring-1 ring-champagne/50")} style={{ "--i": i }}>
      <span className="gs-card-deco" aria-hidden="true" />

      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <ClinicMonogram id={c.patient_id || c.id} name={name} className="size-12 rounded-full text-base" />
          <div className="min-w-0">
            <div className="truncate text-lg font-semibold tracking-tight text-navy">{name}</div>
            <div className="mt-0.5 flex items-center gap-1 truncate text-sm text-muted-foreground">
              <MapPin className="size-3.5 shrink-0 text-teal" />
              <span className="truncate">{c.trip?.from ? `${c.trip.from}, ` : ""}{c.home_country}</span>
            </div>
          </div>
        </div>
        <span className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold", pill.cls)}>
          <span className={cn("size-1.5 rounded-full", pill.dot)} />
          {STAGE_LABEL[c.stage]}
        </span>
      </div>

      {c.needs_doctor && (
        <div className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-destructive/10 px-2.5 py-1 text-xs font-semibold text-destructive">
          <BellRing className="size-3.5 gs-dot-pulse" /> Needs you
        </div>
      )}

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
          <div className="flex items-center gap-1 text-xs text-muted-foreground"><Stethoscope className="size-3 text-teal" /> Treatment</div>
          <div className="mt-0.5 truncate font-semibold text-navy">{c.treatment}</div>
        </div>
        <div className="rounded-2xl bg-navy px-3 py-2.5 text-on-dark">
          <div className="flex items-center gap-1 text-xs text-champagne"><Wallet className="size-3" /> Value</div>
          <div className="mt-0.5 font-semibold">{money(c.clinic_cost, currencyFor(c.home_country))}</div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-navy/8 pt-4 text-sm">
        {c.appointment_at ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-soft/70 px-2.5 py-1 text-xs font-semibold text-teal-deep">
            <CalendarClock className="size-3.5" /> {formatAppointment(c.appointment_at, country)}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">No appointment yet</span>
        )}
        <span className="inline-flex items-center gap-1 font-semibold text-navy group-hover:text-teal-deep">
          {isNew ? "Review request" : "Open case"} <ArrowRight className="gs-arrow size-4" />
        </span>
      </div>
    </Link>
  );
}
