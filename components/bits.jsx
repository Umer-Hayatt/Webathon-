import { Star, CheckCircle2, Circle, CircleDot, XCircle } from "lucide-react";
import { STAGES, STAGE_LABEL, STAGE_HELP } from "@/lib/stages";
import { cn } from "@/lib/utils";

export function Stars({ value = 0, count, size = "size-4" }) {
  return (
    <span className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={cn(size, i <= Math.round(value) ? "fill-[var(--champagne)] text-[var(--champagne)]" : "text-muted-foreground/30")} />
      ))}
      {count !== undefined && (
        <span className="ml-1 text-xs text-muted-foreground">{Number(value) > 0 ? Number(value).toFixed(1) : "New"} {count > 0 && `(${count})`}</span>
      )}
    </span>
  );
}

export function Flash({ sp }) {
  if (!sp) return null;
  const msg = sp.error || sp.ok || sp.info;
  if (!msg) return null;
  return (
    <div className={cn("mb-6 rounded-lg border px-4 py-3 text-sm",
      sp.error ? "border-destructive/30 bg-destructive/5 text-destructive" : "border-primary/30 bg-primary/5 text-primary")}>
      {msg}
    </div>
  );
}

export function PageTitle({ title, subtitle, children }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export function Stat({ label, value, icon: Icon, i = 0 }) {
  return (
    <div className="gs-card p-5" style={{ "--i": i }}>
      <span className="gs-card-deco" aria-hidden="true" />
      <div className="flex items-center justify-between text-sm font-medium text-muted-foreground">
        {label}
        {Icon && (
          <span className="grid size-9 place-items-center rounded-xl bg-teal-soft text-teal-deep">
            <Icon className="size-4" />
          </span>
        )}
      </div>
      <div className="mt-3 text-3xl font-semibold tracking-tight text-navy">{value}</div>
    </div>
  );
}

export function Timeline({ stage, events = [] }) {
  if (stage === "declined") {
    return (
      <div className="flex items-center gap-2 text-destructive"><XCircle className="size-5" /> {STAGE_HELP.declined}</div>
    );
  }
  const current = STAGES.indexOf(stage);
  return (
    <ol className="relative space-y-6 border-l pl-6">
      {STAGES.map((s, i) => {
        const ev = [...events].reverse().find((e) => e.stage === s);
        const done = i < current || stage === "completed";
        const now = i === current && stage !== "completed";
        return (
          <li key={s} className="relative">
            <span className="absolute -left-[33px] top-0 bg-background">
              {done ? <CheckCircle2 className="size-5 text-primary" /> : now ? <CircleDot className="size-5 text-primary" /> : <Circle className="size-5 text-muted-foreground/40" />}
            </span>
            <div className={cn("font-medium", !done && !now && "text-muted-foreground")}>{STAGE_LABEL[s]}</div>
            {now && <div className="text-sm text-muted-foreground">{STAGE_HELP[s]}</div>}
            {ev && (
              <div className="mt-1 text-sm">
                {ev.note && <p className="rounded-md bg-muted px-3 py-2">{ev.note}</p>}
                <p className="mt-1 text-xs text-muted-foreground">{new Date(ev.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</p>
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export const inputCls = "h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function Field({ label, children, hint }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
    </label>
  );
}


/** Section heading inside a gs-card: brand icon tile, title and optional subtitle. */
export function CardHead({ icon: Icon, title, sub, tone = "teal", children }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-center gap-3">
        {Icon && (
          <span className={tone === "champagne" ? "grid size-10 shrink-0 place-items-center rounded-xl bg-champagne-soft text-[#8a6d33]" : "grid size-10 shrink-0 place-items-center rounded-xl bg-teal-soft text-teal-deep"}>
            <Icon className="size-[18px]" />
          </span>
        )}
        <div>
          <h2 className="font-semibold tracking-tight text-navy">{title}</h2>
          {sub && <p className="text-sm text-muted-foreground">{sub}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}
