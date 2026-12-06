"use client";

import { useState, useTransition } from "react";
import { Sparkles, Send, MessageCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { generateAftercare, doctorChat } from "@/app/actions";

/** Doctor's reply box in the aftercare chat, with "Write aftercare with AI" to draft the message. */
export function DoctorReply({ caseId, needsDoctor, phone, canDraft }) {
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const [pending, start] = useTransition();

  const draft = () =>
    start(async () => {
      setNote("");
      const r = await generateAftercare(caseId);
      if (r.error) return setNote(r.error);
      setText(r.text);
      setNote(r.ai ? "Drafted by AI from your notes. Check it, then send." : "AI unavailable, so the standard template was used.");
    });

  const wa = phone && `https://wa.me/${phone.replace(/[^\d]/g, "")}?text=${encodeURIComponent(text)}`;

  return (
    <form action={doctorChat} className="mt-4 space-y-2">
      <input type="hidden" name="case_id" value={caseId} />
      <textarea name="body" value={text} onChange={(e) => setText(e.target.value)} rows={text.length > 200 ? 10 : 2}
        placeholder="Reply to the patient…"
        className="w-full rounded-lg border bg-background px-3 py-2 text-sm leading-relaxed outline-none focus-visible:ring-3 focus-visible:ring-ring/50" />
      {note && <p className="text-xs text-muted-foreground">{note}</p>}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {canDraft && (
            <Button type="button" variant="outline" size="sm" onClick={draft} disabled={pending}>
              {pending ? <Loader2 className="animate-spin" /> : <Sparkles />} {text ? "Redraft aftercare" : "Write aftercare with AI"}
            </Button>
          )}
          {needsDoctor && (
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="resolve" value="1" defaultChecked /> Mark alert as handled</label>
          )}
        </div>
        <div className="flex gap-2">
          {wa && text && (
            <a href={wa} target="_blank" rel="noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#25D366] px-3 text-sm font-medium text-white hover:opacity-90">
              <MessageCircle className="size-4" /> WhatsApp
            </a>
          )}
          <Button type="submit" size="sm"><Send /> Send</Button>
        </div>
      </div>
    </form>
  );
}
