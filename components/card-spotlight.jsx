"use client";

import { useEffect } from "react";

/**
 * Feeds the pointer position into any `.gs-card` under it (as --mx / --my),
 * so the card's soft light follows the cursor. One listener for the page.
 */
export function CardSpotlight() {
  useEffect(() => {
    const onMove = (e) => {
      const card = e.target instanceof Element ? e.target.closest(".gs-card") : null;
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => document.removeEventListener("pointermove", onMove);
  }, []);
  return null;
}
