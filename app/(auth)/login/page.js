import Link from "next/link";
import { Mail, LockKeyhole, ArrowRight } from "lucide-react";
import { signIn } from "@/app/actions";
import { Flash } from "@/components/bits";
import { AuthShell, AuthInput, authSubmitCls } from "@/components/auth/AuthShell";

export default async function LoginPage({ searchParams }) {
  const sp = await searchParams;
  return (
    <AuthShell
      variant="login"
      title="Welcome back"
      subtitle="Log in as a patient, clinic or admin to see your quotes, cases and aftercare."
      footer={
        <>
          New to Global Smile?{" "}
          <Link href="/signup" className="font-semibold text-navy hover:text-teal-deep">Create an account</Link>
        </>
      }
      aside={<CompareCard />}
    >
      <Flash sp={sp} />
      <form action={signIn} className="space-y-4">
        <input type="hidden" name="next" value={sp?.next || ""} />
        <AuthInput icon={Mail} label="Email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" />
        <AuthInput icon={LockKeyhole} label="Password" name="password" type="password" required autoComplete="current-password" placeholder="Your password" />
        <button type="submit" className={`${authSubmitCls} mt-2`}>
          Log in <ArrowRight className="size-4" />
        </button>
      </form>
    </AuthShell>
  );
}

function CompareCard() {
  return (
    <Link
      href="/clinics"
      className="group flex items-center justify-between gap-4 rounded-[28px] border border-navy/10 bg-warm-white px-6 py-5 transition hover:shadow-[var(--shadow-soft)] animate-in fade-in slide-in-from-bottom-2 duration-700"
    >
      <div>
        <div className="font-semibold text-navy">Just looking?</div>
        <div className="text-sm text-muted-foreground">Compare verified clinics and total trip costs, no account needed.</div>
      </div>
      <span className="grid size-10 shrink-0 place-items-center rounded-full border border-navy/15 text-navy transition group-hover:bg-navy group-hover:text-warm-white">
        <ArrowRight className="size-4 -rotate-45" />
      </span>
    </Link>
  );
}
