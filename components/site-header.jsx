import Link from "next/link";
import { LogOut } from "lucide-react";
import { getSession, homeFor } from "@/lib/auth";
import { signOut } from "@/app/actions";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Logo from "@/components/site/Logo";
import { MobileNav } from "@/components/mobile-nav";

const NAV = {
  patient: [["/patient", "My treatments"], ["/clinics", "Find a clinic"], ["/smile", "Smile preview"]],
  doctor: [["/doctor", "Cases"], ["/doctor/schedule", "Schedule"], ["/doctor/clinic", "Clinic profile"]],
  admin: [["/admin", "Admin"], ["/clinics", "Clinics"]],
};
const PUBLIC_NAV = [["/clinics", "Find a clinic"], ["/smile", "Smile preview"], ["/#how", "How it works"], ["/#for-clinics", "For clinics"]];

export async function SiteHeader() {
  const { user, profile } = await getSession();
  const role = profile?.role;
  const links = user ? NAV[role] || [] : PUBLIC_NAV;
  return (
    <header className="sticky top-0 z-30 border-b border-navy/10 bg-ivory/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
        <Link href={user ? homeFor(role) : "/"} className="text-navy" aria-label="Global Smile home">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-1 text-sm font-medium md:flex">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="rounded-full px-3.5 py-2 text-muted-foreground transition-colors hover:bg-navy/5 hover:text-navy">
              {label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <>
              <span className="hidden text-sm text-muted-foreground sm:inline">{profile?.full_name || user.email}</span>
              <Badge variant="secondary" className="capitalize">{role === "doctor" ? "Clinic" : role}</Badge>
              <form action={signOut}>
                <button className={buttonVariants({ variant: "ghost", size: "icon" })} title="Log out" aria-label="Log out"><LogOut /></button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className={buttonVariants({ variant: "ghost", className: "hidden sm:inline-flex" })}>Log in</Link>
              <Link href="/signup" className={buttonVariants({ className: "px-4 hover:bg-teal-deep" })}>Get started</Link>
            </>
          )}
          <MobileNav links={user ? links : [...links, ["/login", "Log in"]]} />
        </div>
      </div>
    </header>
  );
}
