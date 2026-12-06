/**
 * Scroll choreography, one builder per scene. Every builder adds tweens to
 * the story timeline `st` (duration 1 = scroll progress) and reads its
 * timing windows from src/config/experience.js.
 *
 * `$`/`$$` query inside the story root.
 */
import { hero, story } from '@/config/experience';
import {
  clip,
  drawRule,
  fadeOut,
  fadeUp,
  highlight,
  insetOf,
  riseIn,
  riseOut,
  splitChars,
  splitWords,
  windowed,
  zoom,
} from './primitives';

const FULL = 'inset(0% 0% 0% 0% round 0px)';
const zoomOf = (frame) => frame.querySelector('[data-zoom]');
const radius = () => (window.innerWidth < 900 ? 16 : 24);

/* ── Scene 1: the opening statement leaves, the camera keeps pushing in ── */
export function buildIntro(st, $, intro) {
  const { out } = story.intro;
  const frame = $('[data-intro-frame]');
  const end = story.research.in + 0.06; // fully covered by the next panel

  // already visible (the opening showed it) — only hide it once covered
  st.fromTo($('[data-scene="intro"]'), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.0005, immediateRender: false }, end);
  // continue the opening's slow push (opening leaves the zoom at 1.08)
  zoom(st, zoomOf(frame), 1.08, 1.18, 0, end, 'none', false);
  st.fromTo(frame, { yPercent: 0 }, { yPercent: -8, duration: end, ease: 'none', immediateRender: false }, 0);

  st.fromTo('[data-cue]', { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.012, immediateRender: false }, 0.004);
  riseOut(st, intro.words, out - 0.055, 0.035);
  fadeOut(st, $('[data-intro-eyebrow]'), out - 0.06, 0.02);
}

/* ── Scene 2: an ivory panel rises; a patient researching abroad ── */
export function buildResearch(st, $, $$) {
  const { in: a, out } = story.research;
  const layer = $('[data-scene="research"]');
  const frame = $('[data-research-frame]');
  const words = splitWords($('[data-research-text]')).words;
  const quotes = $$('[data-quote]');

  windowed(st, layer, a, story.problems.from + 0.01);
  clip(st, $('[data-research-panel]'), 'inset(100% 0% 0% 0%)', 'inset(0% 0% 0% 0%)', a, 0.05, 'power3.inOut');

  const R = () => `${radius()}px`;
  clip(st, frame, () => `inset(100% 0% 0% 0% round ${R()})`, () => `inset(0% 0% 0% 0% round ${R()})`, a + 0.03, 0.05);
  zoom(st, zoomOf(frame), 1.35, 1, a + 0.03, out - a);

  fadeUp(st, $('[data-research-eyebrow]'), a + 0.04, 0.025, 16);
  drawRule(st, $('[data-research-eyebrow] [data-rule]'), a + 0.042);
  riseIn(st, words, a + 0.045, 0.04);
  highlight(st, $('[data-research-text]'), a + 0.085);

  // quotes appear one by one, then drift apart while you read
  quotes.forEach((q, i) => {
    const t = a + 0.07 + i * 0.014;
    st.fromTo(q, { autoAlpha: 0, y: 40, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.025, ease: 'power3.out', immediateRender: true }, t);
    st.fromTo(q, { yPercent: 0 }, { yPercent: (i % 2 ? 1 : -1) * 45, duration: out - t, ease: 'none', immediateRender: true }, t);
  });

  // leave: text slides out, photo wipes upward
  riseOut(st, words, out, 0.025);
  fadeOut(st, $('[data-research-eyebrow]'), out, 0.02);
  st.fromTo(quotes, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.02, stagger: 0.004, immediateRender: false }, out);
  clip(st, frame, () => `inset(0% 0% 0% 0% round ${R()})`, () => `inset(0% 0% 100% 0% round ${R()})`, out + 0.005, 0.03, 'power3.in', false);
}

/* ── Scene 3: the problems, revealed one at a time ── */
export function buildProblems(st, $, $$) {
  const { from, to, items } = story.problems;
  const layer = $('[data-scene="problems"]');
  const cards = $$('[data-problem]');
  const step = (to - from) / items.length;
  const leave = story.nextSteps.in;
  const R = () => `${radius()}px`;

  windowed(st, layer, from - 0.005, leave + 0.07);

  cards.forEach((card, i) => {
    const t = from + i * step;
    const frame = card.querySelector('[data-problem-frame]');
    const textEl = card.querySelector('[data-problem-text]');
    const words = splitWords(textEl).words;

    clip(st, frame, () => `inset(100% 0% 0% 0% round ${R()})`, () => `inset(0% 0% 0% 0% round ${R()})`, t, 0.045, 'power3.out');
    zoom(st, zoomOf(frame), 1.4, 1, t, 0.08, 'power2.out');
    fadeUp(st, card.querySelector('[data-problem-index]'), t + 0.012, 0.02, 10);
    drawRule(st, card.querySelector('[data-problem-rule]'), t + 0.014, 0.03);
    riseIn(st, words, t + 0.016, 0.035);
    highlight(st, textEl, t + 0.04);

    // the other cards step back as the last one opens into the next scene
    if (i < cards.length - 1) {
      st.fromTo(card, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -24, duration: 0.025, ease: 'power2.in', immediateRender: false }, leave);
    } else {
      st.fromTo(card.querySelector('[data-problem-body]'), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.015, immediateRender: false }, leave);
    }
  });
}

/* ── Scene 4: the last card opens into a consultation ── */
export function buildNextSteps(st, $, $$, stage) {
  const { in: a, out } = story.nextSteps;
  const layer = $('[data-scene="next"]');
  const clipEl = $('[data-next-clip]');
  const frame = $('[data-next-frame]');
  const lastFrame = $$('[data-problem-frame]').at(-1);
  const textEl = $('[data-next-text]');
  const words = splitWords(textEl).words;
  const steps = $$('[data-step]');

  windowed(st, layer, a, story.solution.in + 0.06);

  // open out of the last problem card
  clip(st, clipEl, () => insetOf(lastFrame, stage, radius()), FULL, a, 0.06, 'power3.inOut');
  st.fromTo(clipEl, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.012, immediateRender: true }, a);
  zoom(st, zoomOf(frame), 1.4, 1.06, a, 0.1, 'power2.out');
  zoom(st, zoomOf(frame), 1.06, 1.2, a + 0.1, story.solution.in - a - 0.04, 'none', false);
  st.fromTo('[data-next-scrim]', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.03, immediateRender: true }, a + 0.03);

  riseIn(st, words, a + 0.055, 0.04);
  highlight(st, textEl, a + 0.095);

  // the journey ahead: every step is a question mark
  drawRule(st, $('[data-steps-line]'), a + 0.07, 0.05);
  steps.forEach((el, i) => fadeUp(st, el, a + 0.075 + i * 0.008, 0.02, 14));

  riseOut(st, words, out, 0.025);
  st.fromTo(steps, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.02, stagger: 0.003, immediateRender: false }, out);
  st.fromTo($('[data-steps-line]'), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.02, immediateRender: false }, out);
}

/* ── Final statement: read word by word ── */
export function buildStatement(st, $) {
  const { in: a, out } = story.statement;
  const layer = $('[data-scene="statement"]');
  const textEl = $('[data-statement-text]');
  const { chars } = splitChars(textEl);
  const read = out - a - 0.06; // the reading window

  windowed(st, layer, a - 0.01, story.solution.in + 0.06);
  st.fromTo('[data-statement-veil]', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.03, ease: 'power1.inOut', immediateRender: true }, a - 0.01);
  drawRule(st, $('[data-statement-mark]'), a + 0.005, 0.03);
  st.fromTo(
    chars,
    { opacity: 0.14 },
    { opacity: 1, duration: 0.012, ease: 'none', stagger: { amount: read }, immediateRender: true },
    a + 0.01
  );
  highlight(st, textEl, a + 0.01 + read * 0.5, read * 0.2);

  // into the light
  st.fromTo(
    '[data-statement-inner]',
    { scale: 1, autoAlpha: 1, filter: 'blur(0px)' },
    { scale: 0.92, autoAlpha: 0, filter: 'blur(10px)', duration: 0.035, ease: 'power2.in', immediateRender: true },
    out - 0.025
  );
}

/* ── The turn: warm light opens, Global Smile is introduced ── */
export function buildSolution(st, $) {
  const { in: a, out } = story.solution;
  const layer = $('[data-scene="solution"]');
  const kicker = splitChars($('[data-solution-kicker]')).chars;
  const lineEl = $('[data-solution-line]');
  const words = splitWords(lineEl).words;
  const draws = $('[data-solution-mark]').querySelectorAll('[data-draw]');

  windowed(st, layer, a, null);
  clip(st, $('[data-solution-clip]'), 'circle(0% at 50% 50%)', 'circle(75% at 50% 50%)', a, 0.055, 'power2.inOut');
  st.fromTo('[data-shape]', { scale: 0.6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.08, ease: 'power2.out', immediateRender: true }, a + 0.01);
  st.fromTo('[data-arcs]', { scale: 0.7, rotate: -20, autoAlpha: 0 }, { scale: 1, rotate: 0, autoAlpha: 1, duration: 0.09, ease: 'power2.out', immediateRender: true }, a + 0.015);

  st.fromTo(draws, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.035, stagger: 0.006, ease: 'power2.inOut', immediateRender: true }, a + 0.025);
  st.fromTo(kicker, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.015, stagger: { amount: 0.02 }, ease: 'power2.out', immediateRender: true }, a + 0.03);
  riseIn(st, words, a + 0.04, 0.035);
  highlight(st, lineEl, a + 0.07);

  // make room for the landing section
  st.fromTo(
    '[data-solution-intro]',
    { autoAlpha: 1, yPercent: 0, scale: 1 },
    { autoAlpha: 0, yPercent: -18, scale: 0.96, duration: 0.03, ease: 'power2.in', immediateRender: true },
    out
  );
}

/* ── The landing section assembles ── */
export function buildHero(st, $, $$) {
  const a = hero.at;
  const frame = $('[data-hero-frame]');
  const R = () => `${window.innerWidth < 900 ? 20 : 28}px`;

  st.fromTo('[data-hero]', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.001, immediateRender: true }, a);
  clip(st, frame, () => `inset(18% 22% 18% 22% round 200px)`, () => `inset(0% 0% 0% 0% round ${R()})`, a, 0.06, 'expo.out');
  zoom(st, zoomOf(frame), 1.3, 1, a, 0.09, 'power2.out');
  st.fromTo('[data-hero-ring]', { autoAlpha: 0, scale: 0.85, rotate: -30 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 0.08, ease: 'power2.out', immediateRender: true }, a + 0.01);

  fadeUp(st, $('[data-hero-eyebrow]'), a + 0.012, 0.025, 14);
  st.fromTo('[data-hero-line]', { yPercent: 110 }, { yPercent: 0, duration: 0.04, stagger: 0.009, ease: 'power3.out', immediateRender: true }, a + 0.015);
  fadeUp(st, $$('[data-hero-reveal]'), a + 0.04, 0.03, 22);
  $$('[data-hero-badge]').forEach((b, i) =>
    st.fromTo(b, { autoAlpha: 0, y: 30, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.03, ease: 'back.out(1.6)', immediateRender: true }, a + 0.05 + i * 0.012)
  );
}
