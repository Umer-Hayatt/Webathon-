import Link from "next/link";
import { UserRound, Building2, Mail, LockKeyhole, Phone, MapPin, Globe2, ChevronDown, ArrowRight } from "lucide-react";
import { signUp } from "@/app/actions";
import { Flash } from "@/components/bits";
import { COUNTRY_NAMES } from "@/lib/data";
import { cn } from "@/lib/utils";
import { AuthShell, AuthInput, authSelectCls, authSubmitCls } from "@/components/auth/AuthShell";

export default async function SignupPage({ searchParams }) {
  const sp = await searchParams;
  const role = sp?.role === "doctor" ? "doctor" : "patient";
  return (
    <AuthShell
      variant={role}
      title="Create your account"
      subtitle={
        role === "doctor"
          ? "List your clinic, set your prices and start receiving cases from patients abroad."
          : "Compare the full cost of treatment abroad and follow every step once you book."
      }
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-navy hover:text-teal-deep">Log in</Link>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-1.5 rounded-full border border-navy/10 bg-white/70 p-1.5" role="tablist" aria-label="Account type">
        <RoleTab href="/signup?role=patient" active={role === "patient"} icon={UserRound} title="I'm a patient" />
        <RoleTab href="/signup?role=doctor" active={role === "doctor"} icon={Building2} title="I'm a clinic" />
      </div>
      <p className="mt-2.5 text-center text-xs text-muted-foreground">
        {role === "doctor" ? "List my dental clinic" : "Find & book treatment"}
      </p>

      <div className="mt-6"><Flash sp={sp} /></div>
      <form action={signUp} className="space-y-4">
        <input type="hidden" name="role" value={role} />
        <AuthInput icon={UserRound} label={role === "doctor" ? "Your name (lead dentist)" : "Full name"} name="full_name" required autoComplete="name" />
        {role === "patient" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block px-1 text-[13px] font-medium text-navy/80">Home country</span>
              <span className="relative block">
                <Globe2 className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-navy/45" />
                <select name="home_country" className={authSelectCls} defaultValue="United Kingdom">
                  {COUNTRY_NAMES.map((c) => <option key={c}>{c}</option>)}
                </select>
                <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-navy/45" />
              </span>
            </label>
            <AuthInput icon={MapPin} label="City" name="city" placeholder="e.g. London" autoComplete="address-level2" />
          </div>
        )}
        <AuthInput icon={Phone} label="Phone / WhatsApp" name="phone" placeholder="+44..." autoComplete="tel" />
        <AuthInput icon={Mail} label="Email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" />
        <div>
          <AuthInput icon={LockKeyhole} label="Password" name="password" type="password" minLength={6} required autoComplete="new-password" />
          <span className="mt-1.5 block px-1 text-xs text-muted-foreground">At least 6 characters</span>
        </div>
        <button type="submit" className={`${authSubmitCls} mt-2`}>
          {role === "doctor" ? "Continue to clinic registration" : "Create patient account"} <ArrowRight className="size-4" />
        </button>
      </form>
    </AuthShell>
  );
}

function RoleTab({ href, active, icon: Icon, title }) {
  return (
    <Link
      href={href}
      role="tab"
      aria-selected={active}
      className={cn(
        "flex h-11 items-center justify-center gap-2 rounded-full text-sm font-semibold transition",
        active ? "bg-navy text-warm-white shadow-[0_10px_20px_-12px_rgba(15,29,51,0.7)]" : "text-navy/70 hover:bg-navy/5 hover:text-navy"
      )}
    >
      <Icon className="size-4" />
      {title}
    </Link>
  );
}
