import Link from "next/link";
import { Building2, Users, ClipboardList, Star } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
        <Stat label="Patients" value={patients || 0} icon={Users} />
        <Stat label="Cases" value={cases || 0} icon={ClipboardList} />
        <Stat label="Reviews" value={reviews || 0} icon={Star} />
      </div>

      <h2 className="mt-10 mb-4 text-lg font-semibold">Awaiting verification ({pending.length})</h2>
      <div className="space-y-3">
        {!pending.length && <p className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">No clinics waiting.</p>}
        {pending.map((c) => <ClinicRow key={c.id} c={c} />)}
      </div>

      <h2 className="mt-10 mb-4 text-lg font-semibold">All clinics</h2>
      <div className="space-y-3">
        {clinics?.filter((c) => c.status !== "pending").map((c) => <ClinicRow key={c.id} c={c} />)}
      </div>
    </div>
  );
}

function ClinicRow({ c }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-5">
      <div>
        <div className="flex items-center gap-2">
          <span className="font-semibold">{c.name}</span>
          <Badge variant={c.status === "approved" ? "default" : c.status === "pending" ? "outline" : "destructive"} className="capitalize">{c.status}</Badge>
        </div>
        <div className="text-sm text-muted-foreground">
          {COUNTRIES[c.country]?.flag} {c.city}, {c.country} · {c.doctor_name} · {c.hygiene_badges.length} standards · {c.clinic_prices?.[0]?.count ?? 0} treatments
        </div>
      </div>
      <div className="flex gap-2">
        {c.status === "approved" && <Link href={`/clinics/${c.id}`} className="self-center text-sm text-primary hover:underline">View</Link>}
        {c.status !== "approved" && <StatusBtn id={c.id} status="approved" label="Approve" />}
        {c.status !== "rejected" && <StatusBtn id={c.id} status="rejected" label={c.status === "approved" ? "Suspend" : "Reject"} variant="destructive" />}
      </div>
    </div>
  );
}

function StatusBtn({ id, status, label, variant }) {
  return (
    <form action={setClinicStatus}>
      <input type="hidden" name="clinic_id" value={id} />
      <input type="hidden" name="status" value={status} />
      <Button type="submit" size="sm" variant={variant}>{label}</Button>
    </form>
  );
}
