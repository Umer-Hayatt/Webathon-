"use client";

import { useState } from "react";
import { LocateFixed } from "lucide-react";
import { nearestCity } from "@/lib/pakistan";

/** Fills the city input (by id) with the nearest known Pakistani city to the user's GPS position. */
export function LocateButton({ inputId }) {
  const [msg, setMsg] = useState("");
  function locate() {
    if (!navigator.geolocation) return setMsg("Location not available");
    setMsg("Finding you…");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const city = nearestCity(pos.coords.latitude, pos.coords.longitude);
        const el = document.getElementById(inputId);
        if (el && city) el.value = city;
        setMsg(city ? `Nearest town: ${city}` : "");
      },
      () => setMsg("Location blocked — type your town"),
      { timeout: 8000 },
    );
  }
  return (
    <span className="flex items-center gap-2 text-xs text-muted-foreground">
      <button type="button" onClick={locate} className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
        <LocateFixed className="size-3" /> Use my location
      </button>
      {msg}
    </span>
  );
}
