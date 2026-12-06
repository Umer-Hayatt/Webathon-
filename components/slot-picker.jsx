"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

/** Day tabs + time chips. Submits the chosen slot as `name` (ISO). readOnly = just show availability. */
export function SlotPicker({ days, name = "appointment_at", readOnly = false }) {
  const [day, setDay] = useState(0);
  const [pick, setPick] = useState("");
  if (!days.length) return <p className="text-sm text-muted-foreground">No free times in the next week.</p>;
  const d = days[day];
  return (
    <div className="space-y-3">
      {!readOnly && <input type="hidden" name={name} value={pick} required />}
      <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {days.map((x, i) => (
          <button key={x.key} type="button" onClick={() => setDay(i)}
            className={cn("shrink-0 rounded-lg border px-2.5 py-1.5 text-center text-xs leading-tight",
              i === day ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted")}>
            <div className="font-medium">{x.label.split(" ")[0]}</div>
            <div>{x.label.split(" ").slice(1).join(" ")}</div>
          </button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {d.slots.map((s) => (
          <button key={s.iso} type="button" disabled={readOnly} onClick={() => setPick(s.iso)}
            className={cn("rounded-lg border px-1 py-1.5 text-xs transition",
              pick === s.iso ? "border-primary bg-primary text-primary-foreground" : "bg-background",
              !readOnly && pick !== s.iso && "hover:border-primary")}>
            {s.label}
          </button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        {readOnly ? `${d.slots.length} free times on ${d.label}.` : pick ? `Selected: ${(() => { const pd = days.find((x) => x.slots.some((s) => s.iso === pick)); return `${pd?.label}, ${pd?.slots.find((s) => s.iso === pick)?.label}`; })()}` : "Tap a time to choose it."}
      </p>
    </div>
  );
}
