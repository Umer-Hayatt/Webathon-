import Link from "next/link";
import { ClipboardList, PiggyBank, CheckCircle2, ArrowRight } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { money, currencyFor } from "@/lib/quote";
import { STAGE_LABEL, stageVariant } from "@/lib/stages";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatAppointment } from "@/lib/slots";
import { PageTitle, Stat } from "@/components/bits";

export default async function PatientHome() {
  const { supabase, profile } = await requireRole("patient");
  const { data: cases } = await supabase
    .from("cases").select("*, clinics(name, city, country)").order("created_at", { ascending: false });
  const active = cases?.filter((c) => !["completed", "declined"].includes(c.stage)) || [];
  const saved = cases?.filter((c) => c.stage !== "declined").reduce((s, c) => s + Number(c.savings), 0) || 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageTitle title={`Hello, ${profile.full_name?.split(" ")[0] || "there"}`} subtitle={`Patient account · ${profile.home_country || ""}`}>
        <Link href="/clinics" className={buttonVariants({ className: "h-10 px-4" })}>Find a clinic <ArrowRight /></Link>
      </PageTitle>
      <div className="grid gap-4 md:grid-cols-3">
        <Stat label="Active treatments" value={active.length} icon={ClipboardList} />
        <Stat label="Completed" value={cases?.filter((c) => c.stage === "completed").length || 0} icon={CheckCircle2} />
        <Stat label="Total saved vs. home" value={money(saved, currencyFor(profile.home_country))} icon={PiggyBank} />
      </div>

      <h2 className="mt-10 mb-4 text-lg font-semibold">My treatments</h2>
      {!cases?.length && (
        <div className="rounded-2xl border bg-card p-10 text-center">
          <p className="text-muted-foreground">No treatments yet.</p>
          <Link href="/clinics" className={buttonVariants({ className: "mt-4" })}>Compare clinics</Link>
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {cases?.map((c) => (
          <Link key={c.id} href={`/patient/cases/${c.id}`} className="rounded-2xl border bg-card p-5 transition hover:shadow-md">
            <div className="flex items-start justify-between">
              <div>
                <div className="font-semibold">{c.treatment}</div>
                <div className="text-sm text-muted-foreground">{c.clinics?.name} · {c.clinics?.city}, {c.clinics?.country}</div>
              </div>
              <Badge variant={stageVariant(c.stage)}>{STAGE_LABEL[c.stage]}</Badge>
            </div>
            <div className="mt-4 flex justify-between text-sm">
              {c.appointment_at && <span className="font-medium">{formatAppointment(c.appointment_at, c.clinics?.country)}</span>}
              <span className="text-muted-foreground">Locked total {money(c.total_cost, currencyFor(c.home_country))}</span>
              <span className="font-medium text-primary">{Number(c.savings) >= 0 ? `Saves ${money(c.savings, currencyFor(c.home_country))}` : ""}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
