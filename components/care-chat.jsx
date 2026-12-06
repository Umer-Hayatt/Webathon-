import { Bot, Stethoscope, User, AlertTriangle, Send, Siren } from "lucide-react";
import { Button } from "@/components/ui/button";
import { inputCls } from "@/components/bits";
import { VoiceTextarea } from "@/components/voice-textarea";
import { patientChat, alertDoctor, doctorChat } from "@/app/actions";
import { cn } from "@/lib/utils";

const WHO = {
  patient: { icon: User, label: "Patient" },
  ai: { icon: Bot, label: "Care assistant (AI)" },
  doctor: { icon: Stethoscope, label: "Dentist" },
};

/** Aftercare chat. role = "patient" | "doctor" (whose page this is). */
export function CareChat({ role, caseId, messages = [], needsDoctor, doctorName }) {
  const list = [...messages].sort((a, b) => a.created_at.localeCompare(b.created_at));
  return (
    <section id="chat" className="rounded-2xl border bg-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-semibold"><Bot className="size-4 text-primary" /> Aftercare chat</h2>
        {needsDoctor && (
          <span className="inline-flex items-center gap-1 rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">
            <AlertTriangle className="size-3" /> {role === "doctor" ? "Patient needs you" : `${doctorName || "Your dentist"} has been alerted`}
          </span>
        )}
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        {role === "patient"
          ? "Tell us how you feel, in Urdu or English. The assistant follows your dentist's instructions, and your dentist can read this chat."
          : "The AI answers using your briefing. Red flags (fever, spreading swelling, bleeding that won't stop, trouble swallowing) alert you here."}
      </p>

      <div className="mt-4 max-h-[28rem] space-y-3 overflow-y-auto">
        {!list.length && <p className="rounded-lg bg-muted/50 p-4 text-sm text-muted-foreground">No messages yet.</p>}
        {list.map((m) => {
          const W = WHO[m.sender] || WHO.ai;
          const mine = m.sender === role || (role === "doctor" && m.sender === "ai");
          return (
            <div key={m.id} className={cn("flex gap-2", mine && "flex-row-reverse")}>
              <div className="grid size-7 shrink-0 place-items-center rounded-full bg-muted"><W.icon className="size-3.5" /></div>
              <div className={cn("max-w-[80%] rounded-2xl px-3 py-2 text-sm",
                m.sender === "patient" ? "bg-muted" : m.sender === "doctor" ? "bg-primary text-primary-foreground" : "bg-primary/10",
                m.flagged && "ring-2 ring-destructive/60")}>
                <div className="mb-0.5 text-[11px] opacity-70">{W.label} · {new Date(m.created_at).toLocaleString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</div>
                <div dir="auto" className="whitespace-pre-line">{m.body}</div>
              </div>
            </div>
          );
        })}
      </div>

      {role === "patient" ? (
        <div className="mt-4 space-y-2">
          <form action={patientChat} className="space-y-2">
            <input type="hidden" name="case_id" value={caseId} />
            <VoiceTextarea name="body" rows={2} required placeholder="e.g. halki si soojan hai, kya yeh theek hai?  ·  ابھی بھی ہلکا درد ہے" />
            <Button type="submit" className="w-full"><Send /> Send</Button>
          </form>
          <form action={alertDoctor}>
            <input type="hidden" name="case_id" value={caseId} />
            <Button type="submit" variant="outline" className="w-full border-destructive/40 text-destructive"><Siren /> Alert my doctor</Button>
          </form>
        </div>
      ) : (
        <form action={doctorChat} className="mt-4 space-y-2">
          <input type="hidden" name="case_id" value={caseId} />
          <textarea name="body" rows={2} placeholder="Reply to the patient…" className={`${inputCls} h-auto py-2`} />
          <div className="flex items-center justify-between gap-2">
            {needsDoctor ? (
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="resolve" value="1" defaultChecked /> Mark alert as handled</label>
            ) : <span />}
            <Button type="submit"><Send /> Send</Button>
          </div>
        </form>
      )}
    </section>
  );
}
