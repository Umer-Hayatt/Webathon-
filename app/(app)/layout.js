import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CardSpotlight } from "@/components/card-spotlight";
import { DotPattern } from "@/components/backgrounds/dot-pattern";

export default function AppLayout({ children }) {
  return (
    <div className="relative flex min-h-svh flex-col bg-ivory">
      <DotPattern className="fixed inset-0 -z-0" fade="top" gap={24} size={1.4} opacity={0.55} />
      <SiteHeader />
      <main className="relative flex-1">{children}</main>
      <SiteFooter />
      <CardSpotlight />
    </div>
  );
}
