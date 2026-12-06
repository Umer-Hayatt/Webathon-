/**
 * Reusable scroll-scrubbed animation primitives. Each adds tweens to the
 * story timeline `st`, whose duration is exactly 1 (= scroll progress),
 * so `at` and `dur` are in progress units.
 *
 * Rules that keep reverse scrubbing exact:
 *  • every tween is a fromTo with explicit values
 *  • a target's FIRST tween uses immediateRender: true (pass `first`),
 *    later tweens on the same target/property use false
 */
import { SplitText } from '@/lib/gsap';

/** Split into words, each inside an overflow mask (resize-safe: no lines). */
export const splitWords = (el) =>
  SplitText.create(el, { type: 'words', wordsClass: 'word', mask: 'words' });

/** Split into words + chars (words keep chars together when wrapping). */
export const splitChars = (el) => SplitText.create(el, { type: 'words,chars', wordsClass: 'word', charsClass: 'char' });

/** Show a layer only inside its window — hidden layers cost nothing. */
export function windowed(st, el, a, b) {
  st.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.0005, immediateRender: true }, a);
  if (b != null) st.fromTo(el, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.0005, immediateRender: false }, b);
}

/** Words rise out of their masks. */
export function riseIn(st, words, at, dur = 0.035, first = true) {
  st.fromTo(
    words,
    { yPercent: 115 },
    { yPercent: 0, duration: dur, ease: 'power3.out', stagger: { amount: dur * 0.55 }, immediateRender: first },
    at
  );
}

/** Words slide up and out of their masks. */
export function riseOut(st, words, at, dur = 0.025) {
  st.fromTo(
    words,
    { yPercent: 0 },
    { yPercent: -115, duration: dur, ease: 'power2.in', stagger: { amount: dur * 0.4 }, immediateRender: false },
    at
  );
}

/** Soft fade + lift. */
export function fadeUp(st, el, at, dur = 0.03, y = 24, first = true) {
  st.fromTo(
    el,
    { autoAlpha: 0, y },
    { autoAlpha: 1, y: 0, duration: dur, ease: 'power3.out', stagger: dur * 0.25, immediateRender: first },
    at
  );
}

export function fadeOut(st, el, at, dur = 0.025, y = -20) {
  st.fromTo(
    el,
    { autoAlpha: 1, y: 0 },
    { autoAlpha: 0, y, duration: dur, ease: 'power2.in', immediateRender: false },
    at
  );
}

/** Animate a clip-path between two shapes. */
export function clip(st, el, from, to, at, dur, ease = 'power3.inOut', first = true) {
  st.fromTo(el, { clipPath: from }, { clipPath: to, duration: dur, ease, immediateRender: first }, at);
}

/** Scale an image's inner zoom layer (camera push / settle). */
export function zoom(st, el, from, to, at, dur, ease = 'none', first = true) {
  st.fromTo(el, { scale: from }, { scale: to, duration: dur, ease, immediateRender: first }, at);
}

/** Sweep the colour + underline across highlighted phrases inside `root`. */
export function highlight(st, root, at, dur = 0.02) {
  const ems = root.querySelectorAll('[data-hl]');
  if (!ems.length) return;
  st.fromTo(
    ems,
    { '--hl': 0 },
    { '--hl': 1, duration: dur, ease: 'power2.inOut', stagger: dur * 0.6, immediateRender: true },
    at
  );
}

/** Draw a rule from the left. */
export function drawRule(st, el, at, dur = 0.025) {
  st.fromTo(
    el,
    { scaleX: 0 },
    { scaleX: 1, duration: dur, ease: 'power3.inOut', transformOrigin: '0% 50%', immediateRender: true },
    at
  );
}

/** inset() clip-path that matches `el`'s box inside `stage` (for card → full-screen opens). */
export function insetOf(el, stage, radius = 24) {
  const r = el.getBoundingClientRect();
  const s = stage.getBoundingClientRect();
  const pct = (v, total) => `${((v / total) * 100).toFixed(3)}%`;
  return `inset(${pct(r.top - s.top, s.height)} ${pct(s.right - r.right, s.width)} ${pct(
    s.bottom - r.bottom,
    s.height
  )} ${pct(r.left - s.left, s.width)} round ${radius}px)`;
}
