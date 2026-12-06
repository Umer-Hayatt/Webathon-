import Link from "next/link";
import { Smile, LogOut } from "lucide-react";
import { getSession, homeFor } from "@/lib/auth";
import { signOut } from "@/app/actions";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const NAV = {
  patient: [["/patient", "My treatments"], ["/clinics", "Find a clinic"]],
  doctor: [["/doctor", "Cases"], ["/doctor/clinic", "Clinic profile"]],
  admin: [["/admin", "Admin"], ["/clinics", "Clinics"]],
};

export async function SiteHeader() {
  const { user, profile } = await getSession();
  const role = profile?.role;
  return (
    <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
        <Link href={user ? homeFor(role) : "/"} className="flex items-center gap-2 font-semibold">
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground"><Smile className="size-5" /></span>
          Global Smile
        </Link>
        <nav className="hidden items-center gap-1 text-sm md:flex">
          {(user ? NAV[role] || [] : [["/clinics", "Find a clinic"], ["/#how", "How it works"], ["/#clinics", "For clinics"]]).map(([href, label]) => (
            <Link key={href} href={href} className="rounded-md px-3 py-2 text-muted-foreground hover:bg-muted hover:text-foreground">{label}</Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <>
              <span className="hidden text-sm text-muted-foreground sm:inline">{profile?.full_name || user.email}</span>
              <Badge variant="secondary" className="capitalize">{role === "doctor" ? "Clinic" : role}</Badge>
              <form action={signOut}>
                <button className={buttonVariants({ variant: "ghost", size: "icon" })} title="Log out"><LogOut /></button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className={buttonVariants({ variant: "ghost" })}>Log in</Link>
              <Link href="/signup" className={buttonVariants()}>Get started</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
