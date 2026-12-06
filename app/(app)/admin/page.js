import Link from "next/link";
import { Building2, Users, ClipboardList, Star, MapPin, Stethoscope, ShieldCheck, ListChecks, ArrowRight } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { ClinicMonogram } from "@/components/clinic-monogram";
import { cn } from "@/lib/utils";
import { PageTitle, Stat, Flash } from "@/components/bits";
import { setClinicStatus } from "@/app/actions";
import { COUNTRIES } from "@/lib/data";

export default async function AdminPage({ searchParams }) {
  const sp = await searchParams;
  const { supabase } = await requireRole("admin");
  const [{ data: clinics }, { count: patients }, { count: cases }, { count: reviews }] = await Promise.all([
    supabase.from("clinics").select("*, clinic_prices(count)").order("created_at", { ascending: false }),
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "patient"),
    supabase.from("cases").select("*", { count: "exact", head: true }),
    supabase.from("reviews").select("*", { count: "exact", head: true }),
  ]);
  const pending = clinics?.filter((c) => c.status === "pending") || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageTitle title="Platform admin" subtitle="Verify clinics before patients can see them." />
      <Flash sp={sp} />
      <div className="grid gap-4 md:grid-cols-4">
        <Stat label="Clinics" value={clinics?.length || 0} icon={Building2} />
        <Stat label="Patients" value={patients || 0} icon={Users} i={1} />
        <Stat label="Cases" value={cases || 0} icon={ClipboardList} i={2} />
        <Stat label="Reviews" value={reviews || 0} icon={Star} i={3} />
      </div>

      <h2 className="mt-10 mb-4 text-lg font-semibold">Awaiting verification ({pending.length})</h2>
      <div className="space-y-4">
        {!pending.length && <p className="gs-card p-6 text-sm text-muted-foreground">No clinics waiting.</p>}
        {pending.map((c, i) => <ClinicRow key={c.id} c={c} i={i} />)}
      </div>

      <h2 className="mt-10 mb-4 text-lg font-semibold">All clinics</h2>
      <div className="space-y-4">
        {clinics?.filter((c) => c.status !== "pending").map((c, i) => <ClinicRow key={c.id} c={c} i={i} />)}
      </div>
    </div>
  );
}

const STATUS = {
  approved: { label: "Approved", pill: "bg-teal-soft text-teal-deep", dot: "bg-teal" },
  pending: { label: "Pending", pill: "bg-champagne-soft text-[#8a6d33]", dot: "bg-champagne gs-dot-pulse" },
  rejected: { label: "Rejected", pill: "bg-destructive/10 text-destructive", dot: "bg-destructive" },
};

function ClinicRow({ c, i }) {
  const st = STATUS[c.status] || STATUS.pending;
  return (
    <div className="gs-card flex flex-wrap items-center justify-between gap-5 p-5 md:px-6" style={{ "--i": i }}>
      <span className="gs-card-deco" aria-hidden="true" />
      <div className="flex min-w-0 items-center gap-4">
        <ClinicMonogram id={c.id} name={c.name} />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="truncate text-lg font-semibold tracking-tight text-navy">{c.name}</span>
            <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold", st.pill)}>
              <span className={cn("size-1.5 rounded-full", st.dot)} />
              {st.label}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
            <Meta icon={MapPin}>{COUNTRIES[c.country]?.flag} {c.city}, {c.country}</Meta>
            <Meta icon={Stethoscope}>{c.doctor_name}</Meta>
            <Meta icon={ShieldCheck}>{c.hygiene_badges.length} standards</Meta>
            <Meta icon={ListChecks}>{c.clinic_prices?.[0]?.count ?? 0} treatments</Meta>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {c.status === "approved" && (
          <Link href={`/clinics/${c.id}`} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-navy/12 bg-white/70 px-4 text-sm font-semibold text-navy transition hover:border-teal hover:text-teal-deep">
            View <ArrowRight className="gs-arrow size-3.5" />
          </Link>
        )}
        {c.status !== "approved" && <StatusBtn id={c.id} status="approved" label="Approve" />}
        {c.status !== "rejected" && <StatusBtn id={c.id} status="rejected" label={c.status === "approved" ? "Suspend" : "Reject"} danger />}
      </div>
    </div>
  );
}

function Meta({ icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon className="size-3.5 text-teal" />
      {children}
    </span>
  );
}

function StatusBtn({ id, status, label, danger }) {
  return (
    <form action={setClinicStatus}>
      <input type="hidden" name="clinic_id" value={id} />
      <input type="hidden" name="status" value={status} />
      <Button
        type="submit"
        size="sm"
        className={cn(
          "h-9 rounded-full px-4 font-semibold",
          danger ? "bg-destructive/10 text-destructive hover:bg-destructive hover:text-white" : "bg-navy text-warm-white hover:bg-teal-deep"
        )}
      >
        {label}
      </Button>
    </form>
  );
}
