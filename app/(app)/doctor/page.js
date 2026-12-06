import Link from "next/link";
import { Inbox, Activity, CheckCircle2, Star, Clock } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { money, currencyFor } from "@/lib/quote";
import { STAGES, STAGE_LABEL, stageVariant } from "@/lib/stages";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageTitle, Stat, Stars } from "@/components/bits";
import { formatAppointment } from "@/lib/slots";
import { cn } from "@/lib/utils";

export default async function DoctorHome({ searchParams }) {
  const sp = await searchParams;
  const { supabase, user } = await requireRole("doctor");
  const { data: clinic } = await supabase.from("clinics").select("*").eq("owner_id", user.id).maybeSingle();

  if (!clinic) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold">Register your clinic</h1>
        <p className="mt-2 text-muted-foreground">Add your clinic details, prices and hygiene standards to start receiving patients.</p>
        <Link href="/doctor/clinic" className={buttonVariants({ className: "mt-6 h-10 px-5" })}>Register clinic</Link>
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
          <span className={cn("flex items-center gap-2 rounded-lg border px-3 py-2 text-sm", clinic.status === "pending" ? "border-amber-300 bg-amber-50 text-amber-800" : "border-destructive/30 text-destructive")}>
            <Clock className="size-4" /> {clinic.status === "pending" ? "Awaiting admin verification. You're not visible to patients yet." : "Registration rejected"}
          </span>
        )}
      </PageTitle>

      <div className="grid gap-4 md:grid-cols-4">
        <Stat label="New requests" value={count("requested")} icon={Inbox} />
        <Stat label="In progress" value={["consultation", "treatment", "recovery", "follow_up"].reduce((s, x) => s + count(x), 0)} icon={Activity} />
        <Stat label="Completed" value={count("completed")} icon={CheckCircle2} />
        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between text-sm text-muted-foreground">Rating <Star className="size-4" /></div>
          <div className="mt-2"><Stars value={stats?.avg_rating || 0} count={Number(stats?.review_count || 0)} /></div>
        </div>
      </div>

      <div className="mt-10 mb-4 flex flex-wrap gap-2">
        {["all", ...STAGES].map((s) => (
          <Link key={s} href={s === "all" ? "/doctor" : `/doctor?stage=${s}`}
            className={cn("rounded-full border px-3 py-1 text-sm", filter === s ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted")}>
            {s === "all" ? "All" : STAGE_LABEL[s]} {s !== "all" && <span className="opacity-70">({count(s)})</span>}
          </Link>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-muted-foreground">
            <tr><th className="px-4 py-3 font-medium">Patient</th><th className="px-4 py-3 font-medium">Treatment</th><th className="px-4 py-3 font-medium">Appointment</th><th className="px-4 py-3 font-medium">From</th><th className="px-4 py-3 font-medium">Value</th><th className="px-4 py-3 font-medium">Stage</th><th></th></tr>
          </thead>
          <tbody>
            {!list.length && <tr><td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">No cases here yet.</td></tr>}
            {list.map((c) => (
              <tr key={c.id} className={cn("border-t", c.stage === "requested" && "bg-primary/5")}>
                <td className="px-4 py-3 font-medium">{c.profiles?.full_name || "Patient"}{c.needs_doctor && <span className="ml-2 rounded-full bg-destructive/10 px-2 py-0.5 text-xs text-destructive">Needs you</span>}</td>
                <td className="px-4 py-3">{c.treatment}</td>
                <td className="px-4 py-3">{c.appointment_at ? formatAppointment(c.appointment_at, clinic.country) : "—"}</td>
                <td className="px-4 py-3 text-muted-foreground">{c.trip?.from ? `${c.trip.from}, ` : ""}{c.home_country}</td>
                <td className="px-4 py-3">{money(c.clinic_cost, currencyFor(c.home_country))}</td>
                <td className="px-4 py-3"><Badge variant={stageVariant(c.stage)}>{STAGE_LABEL[c.stage]}</Badge></td>
                <td className="px-4 py-3 text-right"><Link href={`/doctor/cases/${c.id}`} className={buttonVariants({ size: "sm", variant: "outline" })}>Open</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
