"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

/** Small-screen menu for the site header (the desktop links hide under md). */
export function MobileNav({ links }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        className="grid size-10 place-items-center rounded-full text-navy hover:bg-navy/5"
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>
      {open && (
        <nav className="absolute inset-x-0 top-16 border-b border-navy/10 bg-ivory px-4 pb-5 pt-2 shadow-[var(--shadow-soft)] animate-in fade-in slide-in-from-top-2">
          {links.map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)} className="block border-b border-navy/5 py-3.5 text-base font-medium text-navy last:border-0">
              {label}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
