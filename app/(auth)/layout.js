import { DotPattern } from "@/components/backgrounds/dot-pattern";

// Log in / Create account: a focused, full-screen layout without the site
// header and footer (the logo in the form card links home).
export default function AuthLayout({ children }) {
  return (
    <div className="relative min-h-svh bg-ivory">
      <DotPattern className="fixed" fade="radial" gap={24} size={1.4} opacity={0.6} />
      <main className="relative">{children}</main>
    </div>
  );
}
