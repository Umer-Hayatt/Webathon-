import { requireRole } from "@/lib/auth";
import { COUNTRY_NAMES, TREATMENT_NAMES, HYGIENE_BADGES } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Flash, PageTitle, Field, inputCls } from "@/components/bits";
import { saveClinic } from "@/app/actions";
import { DAY_NAMES } from "@/lib/slots";

export default async function ClinicProfile({ searchParams }) {
  const sp = await searchParams;
  const { supabase, user, profile } = await requireRole("doctor");
  const { data: clinic } = await supabase.from("clinics").select("*, clinic_prices(treatment, price_usd)").eq("owner_id", user.id).maybeSingle();
  const prices = Object.fromEntries((clinic?.clinic_prices || []).map((p) => [p.treatment, p.price_usd]));

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <PageTitle title={clinic ? "Clinic profile" : "Register your clinic"}
        subtitle={clinic ? `Status: ${clinic.status}` : "Patients see this after an admin verifies your clinic."} />
      <Flash sp={sp} />
      <form action={saveClinic} className="space-y-6">
        <section className="grid gap-4 rounded-2xl border bg-card p-6 md:grid-cols-2">
          <h2 className="font-semibold md:col-span-2">Clinic details</h2>
          <Field label="Clinic name"><input name="name" required defaultValue={clinic?.name} className={inputCls} /></Field>
          <Field label="Lead dentist"><input name="doctor_name" defaultValue={clinic?.doctor_name || profile.full_name} className={inputCls} /></Field>
          <Field label="City"><input name="city" required defaultValue={clinic?.city} className={inputCls} /></Field>
          <Field label="Country">
            <select name="country" defaultValue={clinic?.country || "Pakistan"} className={inputCls}>
              {COUNTRY_NAMES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Phone / WhatsApp"><input name="phone" defaultValue={clinic?.phone || profile.phone || ""} className={inputCls} /></Field>
          <Field label="Years of experience"><input name="years_experience" type="number" min={0} defaultValue={clinic?.years_experience || 5} className={inputCls} /></Field>
          <Field label="Partner hotel price per night (USD)" hint="Used to estimate patients' total trip cost">
            <input name="hotel_per_night" type="number" min={0} defaultValue={clinic?.hotel_per_night || 40} className={inputCls} />
          </Field>
          <div className="md:col-span-2">
            <Field label="About the clinic"><textarea name="description" rows={3} defaultValue={clinic?.description} className={`${inputCls} h-auto py-2`} /></Field>
          </div>
        </section>

        <section className="grid gap-4 rounded-2xl border bg-card p-6 md:grid-cols-3">
          <div className="md:col-span-3">
            <h2 className="font-semibold">Working hours</h2>
            <p className="text-sm text-muted-foreground">Patients can only book free slots inside these hours.</p>
          </div>
          <div className="flex flex-wrap gap-2 md:col-span-3">
            {DAY_NAMES.map((d, i) => (
              <label key={d} className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                <input type="checkbox" name="working_days" value={i} defaultChecked={(clinic?.working_days || [1, 2, 3, 4, 5, 6]).includes(i)} className="accent-[var(--primary)]" /> {d}
              </label>
            ))}
          </div>
          <Field label="Opens"><input name="open_time" type="time" defaultValue={(clinic?.open_time || "10:00").slice(0, 5)} className={inputCls} /></Field>
          <Field label="Closes"><input name="close_time" type="time" defaultValue={(clinic?.close_time || "18:00").slice(0, 5)} className={inputCls} /></Field>
          <Field label="Appointment length">
            <select name="slot_minutes" defaultValue={String(clinic?.slot_minutes || 30)} className={inputCls}>
              {[15, 20, 30, 45, 60, 90].map((m) => <option key={m} value={m}>{m} min</option>)}
            </select>
          </Field>
        </section>

        <section className="rounded-2xl border bg-card p-6">
          <h2 className="font-semibold">Hygiene & safety standards</h2>
          <p className="text-sm text-muted-foreground">Shown to patients as trust badges.</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {HYGIENE_BADGES.map((b) => (
              <label key={b} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                <input type="checkbox" name="hygiene_badges" value={b} defaultChecked={clinic?.hygiene_badges?.includes(b)} className="accent-[var(--primary)]" /> {b}
              </label>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border bg-card p-6">
          <h2 className="font-semibold">Treatment prices (USD)</h2>
          <p className="text-sm text-muted-foreground">Leave blank for treatments you don't offer.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {TREATMENT_NAMES.map((t) => (
              <label key={t} className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm">
                {t}
                <input name={`price:${t}`} type="number" min={0} defaultValue={prices[t] ?? ""} className={`${inputCls} w-28`} placeholder="—" />
              </label>
            ))}
          </div>
        </section>

        <Button type="submit" className="h-10 px-6">{clinic ? "Save changes" : "Submit for verification"}</Button>
      </form>
    </div>
  );
}
