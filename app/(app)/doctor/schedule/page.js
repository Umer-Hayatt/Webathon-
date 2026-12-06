import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { buildSlots, formatAppointment } from "@/lib/slots";
import { PageTitle } from "@/components/bits";
import { buttonVariants } from "@/components/ui/button";
import { toggleBlock } from "@/app/actions";
import { cn } from "@/lib/utils";

export const metadata = { title: "Schedule · Global Smile" };

export default async function Schedule({ searchParams }) {
  const sp = await searchParams;
  const week = Math.max(0, Math.min(8, Number(sp.week) || 0));
  const { supabase, user } = await requireRole("doctor");
  const { data: clinic } = await supabase.from("clinics").select("*").eq("owner_id", user.id).maybeSingle();
  if (!clinic) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-muted-foreground">Register your clinic first.</p>
        <Link href="/doctor/clinic" className={buttonVariants({ className: "mt-4" })}>Clinic profile</Link>
      </div>
    );
  }

  const now = new Date();
  const days = buildSlots({ clinic, now, days: 6, startDay: week * 7 }); // every slot in working hours
  const from = days[0]?.slots[0]?.iso, to = days.at(-1)?.slots.at(-1)?.iso;
  const [{ data: booked }, { data: blocks }] = await Promise.all([
    supabase.from("cases").select("id, treatment, stage, appointment_at, profiles!cases_patient_id_fkey(full_name)")
      .eq("clinic_id", clinic.id).neq("stage", "declined").gte("appointment_at", from || now.toISOString()).lte("appointment_at", to || now.toISOString()),
    supabase.from("clinic_blocks").select("starts_at").eq("clinic_id", clinic.id),
  ]);
  const byTime = Object.fromEntries((booked || []).map((c) => [new Date(c.appointment_at).getTime(), c]));
  const blocked = new Set((blocks || []).map((b) => new Date(b.starts_at).getTime()));
  const count = (booked || []).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageTitle title="Schedule" subtitle={`${clinic.open_time.slice(0, 5)}–${clinic.close_time.slice(0, 5)}, ${clinic.slot_minutes}-minute slots. Tap a free slot to block it; tap again to free it.`}>
        <Link href="/doctor/clinic" className={buttonVariants({ variant: "outline" })}>Change hours</Link>
      </PageTitle>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Link href={`/doctor/schedule?week=${week - 1}`} aria-disabled={week === 0}
            className={buttonVariants({ variant: "outline", size: "icon", className: week === 0 && "pointer-events-none opacity-40" })}><ChevronLeft /></Link>
          <Link href={`/doctor/schedule?week=${week + 1}`} className={buttonVariants({ variant: "outline", size: "icon" })}><ChevronRight /></Link>
          <span className="text-sm text-muted-foreground">{week === 0 ? "Next 6 working days" : `${week} week${week > 1 ? "s" : ""} ahead`} · {count} booked</span>
        </div>
        <div className="flex gap-3 text-xs">
          <Legend className="bg-primary text-primary-foreground" label="Booked" />
          <Legend className="border bg-background" label="Free" />
          <Legend className="bg-muted text-muted-foreground line-through" label="Blocked" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {days.map((d) => (
          <section key={d.key} className="rounded-2xl border bg-card p-4">
            <h2 className="mb-3 font-semibold">{d.label}</h2>
            <div className="grid grid-cols-3 gap-1.5">
              {d.slots.map((s) => {
                const t = new Date(s.iso).getTime();
                const c = byTime[t];
                if (c) {
                  return (
                    <Link key={s.iso} href={`/doctor/cases/${c.id}`} title={`${c.profiles?.full_name || "Patient"} · ${c.treatment}`}
                      className="col-span-3 flex items-center justify-between gap-2 rounded-lg bg-primary px-2.5 py-1.5 text-xs text-primary-foreground hover:opacity-90">
                      <b>{s.label}</b><span className="truncate">{c.profiles?.full_name || "Patient"} · {c.treatment.replace(" (per tooth)", "")}</span>
                    </Link>
                  );
                }
                const isBlocked = blocked.has(t);
                return (
                  <form key={s.iso} action={toggleBlock}>
                    <input type="hidden" name="starts_at" value={s.iso} />
                    <input type="hidden" name="blocked" value={isBlocked ? "1" : "0"} />
                    <input type="hidden" name="week" value={week} />
                    <button className={cn("w-full rounded-lg px-1 py-1.5 text-xs transition",
                      isBlocked ? "bg-muted text-muted-foreground line-through" : "border bg-background hover:border-primary")}>
                      {s.label}
                    </button>
                  </form>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      {!days.length && <p className="rounded-xl border bg-card p-8 text-center text-muted-foreground">No working days set. Add them on your clinic profile.</p>}
      <p className="mt-6 text-xs text-muted-foreground">Times are your clinic&apos;s local time. Next booking: {booked?.[0] ? formatAppointment(booked.sort((a, b) => a.appointment_at.localeCompare(b.appointment_at))[0].appointment_at, clinic.country) : "none"}.</p>
    </div>
  );
}

function Legend({ className, label }) {
  return <span className="flex items-center gap-1.5"><span className={cn("rounded px-2 py-0.5", className)}>9:00</span>{label}</span>;
}
