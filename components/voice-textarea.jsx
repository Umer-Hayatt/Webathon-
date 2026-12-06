"use client";

import { useRef, useState } from "react";
import { Mic, Square } from "lucide-react";
import { inputCls } from "@/components/bits";

/** Textarea with a mic button (browser speech recognition, Urdu or English). */
export function VoiceTextarea({ name, defaultValue = "", placeholder, rows = 3, required }) {
  const ref = useRef(null);
  const rec = useRef(null);
  const [lang, setLang] = useState("ur-PK");
  const [listening, setListening] = useState(false);
  const [err, setErr] = useState("");

  function toggle() {
    if (listening) return rec.current?.stop();
    const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SR) return setErr("Voice works in Chrome. Please type instead.");
    const r = new SR();
    r.lang = lang;
    r.interimResults = false;
    r.continuous = false;
    r.onresult = (e) => {
      const said = Array.from(e.results).map((x) => x[0].transcript).join(" ");
      if (ref.current) ref.current.value = [ref.current.value, said].filter(Boolean).join(" ");
    };
    r.onerror = (e) => setErr(e.error === "not-allowed" ? "Microphone blocked." : "Didn't catch that, try again.");
    r.onend = () => setListening(false);
    rec.current = r;
    setErr("");
    setListening(true);
    r.start();
  }

  return (
    <div className="space-y-1.5">
      <div className="relative">
        <textarea ref={ref} name={name} rows={rows} required={required} defaultValue={defaultValue} placeholder={placeholder}
          className={`${inputCls} h-auto py-2 pr-12`} />
        <button type="button" onClick={toggle} aria-label={listening ? "Stop recording" : "Speak"}
          className={`absolute right-2 top-2 grid size-8 place-items-center rounded-full ${listening ? "animate-pulse bg-destructive text-white" : "bg-primary text-primary-foreground"}`}>
          {listening ? <Square className="size-3.5" /> : <Mic className="size-4" />}
        </button>
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span>Speak in</span>
        <select value={lang} onChange={(e) => setLang(e.target.value)} className="rounded border bg-background px-1 py-0.5">
          <option value="ur-PK">اردو Urdu</option>
          <option value="en-PK">English</option>
        </select>
        {listening && <span className="text-destructive">Listening…</span>}
        {err && <span className="text-destructive">{err}</span>}
      </div>
    </div>
  );
}
