import Link from "next/link";
import { UserRound, Building2 } from "lucide-react";
import { signUp } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Flash, Field, inputCls } from "@/components/bits";
import { COUNTRY_NAMES } from "@/lib/data";
import { cn } from "@/lib/utils";

export default async function SignupPage({ searchParams }) {
  const sp = await searchParams;
  const role = sp?.role === "doctor" ? "doctor" : "patient";
  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <div className="rounded-2xl border bg-card p-8 shadow-sm">
        <h1 className="text-2xl font-semibold">Create your account</h1>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <RoleTab href="/signup?role=patient" active={role === "patient"} icon={UserRound} title="I'm a patient" text="Find & book treatment" />
          <RoleTab href="/signup?role=doctor" active={role === "doctor"} icon={Building2} title="I'm a clinic" text="List my dental clinic" />
        </div>
        <div className="mt-6"><Flash sp={sp} /></div>
        <form action={signUp} className="space-y-4">
          <input type="hidden" name="role" value={role} />
          <Field label={role === "doctor" ? "Your name (lead dentist)" : "Full name"}>
            <input name="full_name" required className={inputCls} />
          </Field>
          {role === "patient" && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Home country">
                <select name="home_country" className={inputCls} defaultValue="United Kingdom">
                  {COUNTRY_NAMES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="City"><input name="city" className={inputCls} placeholder="e.g. London" /></Field>
            </div>
          )}
          <Field label="Phone / WhatsApp"><input name="phone" className={inputCls} placeholder="+44..." /></Field>
          <Field label="Email"><input name="email" type="email" required className={inputCls} /></Field>
          <Field label="Password" hint="At least 6 characters"><input name="password" type="password" minLength={6} required className={inputCls} /></Field>
          <Button type="submit" className="h-10 w-full">
            {role === "doctor" ? "Continue to clinic registration" : "Create patient account"}
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account? <Link href="/login" className="text-primary hover:underline">Log in</Link>
        </p>
      </div>
    </div>
  );
}

function RoleTab({ href, active, icon: Icon, title, text }) {
  return (
    <Link href={href} className={cn("rounded-xl border p-4 transition", active ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "hover:bg-muted")}>
      <Icon className={cn("size-5", active ? "text-primary" : "text-muted-foreground")} />
      <div className="mt-2 text-sm font-medium">{title}</div>
      <div className="text-xs text-muted-foreground">{text}</div>
    </Link>
  );
}
