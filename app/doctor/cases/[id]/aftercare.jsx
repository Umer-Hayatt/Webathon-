"use client";

import { useState, useTransition } from "react";
import { Sparkles, Send, MessageCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { generateAftercare, sendMessage } from "@/app/actions";

export function AftercareComposer({ caseId, phone }) {
  const [text, setText] = useState("");
  const [ai, setAi] = useState(false);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();

  const generate = () =>
    start(async () => {
      setErr("");
      const r = await generateAftercare(caseId);
      if (r.error) setErr(r.error);
      else { setText(r.text); setAi(r.ai); }
    });

  const wa = `https://wa.me/${(phone || "").replace(/[^\d]/g, "")}?text=${encodeURIComponent(text)}`;

  return (
    <div className="mt-4 space-y-3">
      <Button type="button" variant="outline" onClick={generate} disabled={pending}>
        {pending ? <Loader2 className="animate-spin" /> : <Sparkles />} {text ? "Regenerate" : "Generate aftercare"}
      </Button>
      {err && <p className="text-sm text-destructive">{err}</p>}
      {text && (
        <form action={sendMessage} className="space-y-3">
          <input type="hidden" name="case_id" value={caseId} />
          <input type="hidden" name="ai" value={ai ? "1" : "0"} />
          {!ai && <p className="text-xs text-muted-foreground">AI unavailable, so the standard template was used.</p>}
          <textarea name="body" value={text} onChange={(e) => setText(e.target.value)} rows={12}
            className="w-full rounded-lg border bg-background p-3 text-sm leading-relaxed outline-none focus-visible:ring-3 focus-visible:ring-ring/50" />
          <div className="flex flex-wrap gap-2">
            <Button type="submit"><Send /> Send to patient inbox</Button>
            <a href={wa} target="_blank" rel="noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#25D366] px-3 text-sm font-medium text-white hover:opacity-90">
              <MessageCircle className="size-4" /> Send via WhatsApp
            </a>
          </div>
        </form>
      )}
    </div>
  );
}
