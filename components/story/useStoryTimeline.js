'use client';

import { useEffect } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { store, setFlag } from '@/lib/store';
import { journey, opening } from '@/config/experience';
import { splitWords } from './timeline/primitives';
import {
  buildHero,
  buildIntro,
  buildNextSteps,
  buildProblems,
  buildResearch,
  buildSolution,
  buildStatement,
} from './timeline/scenes';

const lockScroll = () => {
  document.documentElement.classList.add('is-locked');
  store.lenis?.stop();
};
const unlockScroll = () => {
  document.documentElement.classList.remove('is-locked');
  store.lenis?.start();
};

/** Resolve once the first photo is decoded (or after `timeout` ms). */
function imageReady(img, timeout) {
  return new Promise((resolve) => {
    if (!img || (img.complete && img.naturalWidth)) return resolve();
    const t = setTimeout(resolve, timeout);
    img.addEventListener('load', () => (clearTimeout(t), resolve()), { once: true });
    img.addEventListener('error', () => (clearTimeout(t), resolve()), { once: true });
  });
}

/**
 * All choreography for <CinematicStory/>:
 *  1. opening — a short autoplay reveal of the first scene (scroll locked;
 *     any scroll gesture fast-forwards it)
 *  2. story   — one scroll-scrubbed timeline (duration 1 = progress),
 *     pinned with ScrollTrigger, assembled from ./timeline/scenes
 * Everything lives in one gsap.context and is reverted on unmount.
 */
export function useStoryTimeline(rootRef) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let cancelled = false;
    let openTl = null;
    const ctx = gsap.context(() => {}, root);
    const $ = (sel) => root.querySelector(sel);
    const $$ = (sel) => Array.from(root.querySelectorAll(sel));
    const stage = root.firstElementChild;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const intro = {};

    lockScroll();
    window.scrollTo(0, 0);

    /* ───────────────────────── 1. OPENING ───────────────────────── */
    const buildOpening = () => {
      const frame = $('[data-intro-frame]');
      const textEl = $('[data-intro-text]');
      intro.words = splitWords(textEl).words;

      const tl = gsap.timeline({ onComplete: finishOpening, defaults: { ease: 'power3.out' } });
      tl.timeScale(opening.speed * (reduce ? 3 : 1));

      tl.set('[data-scene="intro"]', { autoAlpha: 1 })
        .fromTo(
          frame,
          { clipPath: 'inset(28% 30% 28% 30% round 28px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.5, ease: 'expo.inOut' },
          0.1
        )
        .fromTo(frame.querySelector('[data-zoom]'), { scale: 1.3 }, { scale: 1.08, duration: 2.2 }, 0.1)
        .fromTo('[data-intro-scrim]', { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.1, ease: 'power2.inOut' }, 0.6)
        .fromTo('[data-intro-eyebrow]', { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.9 }, 1.0)
        .fromTo('[data-intro-eyebrow] [data-rule]', { scaleX: 0 }, { scaleX: 1, transformOrigin: '0% 50%', duration: 0.9, ease: 'power3.inOut' }, 1.0)
        .fromTo(intro.words, { yPercent: 115 }, { yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: 0.035 }, 1.05)
        .fromTo(textEl.querySelectorAll('[data-hl]'), { '--hl': 0 }, { '--hl': 1, duration: 0.8, ease: 'power2.inOut' }, 1.75)
        .fromTo('[data-cue]', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 2.0);

      openTl = tl;
    };

    /* ───────────────────────── 2. STORY ───────────────────────── */
    function finishOpening() {
      if (cancelled || store.openingDone) return;
      ctx.add(buildStory);
      setFlag('openingDone', true);
      unlockScroll();
    }

    function buildStory() {
      const st = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
      st.to(store, { progress: 1, duration: 1 }, 0);

      buildIntro(st, $, intro);
      buildResearch(st, $, $$);
      buildProblems(st, $, $$);
      buildNextSteps(st, $, $$, stage);
      buildStatement(st, $);
      buildSolution(st, $);
      buildHero(st, $, $$);
      st.set({}, {}, 1); // duration is exactly 1 = scroll progress

      // Once the story has played to the end and the reader has scrolled past
      // it, it is "retired": frozen on its final frame (the hero), unpinned,
      // and its scroll distance removed. The page then behaves like a normal
      // page starting at the hero, so scrolling up never replays the intro.
      let pastEnd = false;
      let retired = false;
      const retire = () => {
        if (retired || !pastEnd || st.progress() < 0.999) return;
        retired = true;
        const distance = trigger.end - trigger.start;
        const y = Math.max(0, (store.lenis?.scroll ?? window.scrollY) - distance);
        // stop the scrub, unpin (removes the spacer) but keep the timeline alive,
        // then put it back on its final frame: unpinning resets it to 0
        trigger.getTween()?.kill();
        trigger.kill(undefined, true);
        st.progress(1);
        store.journeyTrigger = null;
        setFlag('storyDone', true);
        if (store.lenis) store.lenis.scrollTo(y, { immediate: true, force: true });
        window.scrollTo(0, y);
        ScrollTrigger.refresh();
      };

      // tone under the navbar / scrollbar + the navbar's full menu
      st.eventCallback('onUpdate', () => {
        const p = store.progress;
        const tone = journey.tones.reduce((cur, [at, t]) => (p >= at ? t : cur), journey.tones[0][1]);
        setFlag('tone', tone);
        setFlag('revealed', p >= journey.revealAt);
        retire();
      });

      const trigger = ScrollTrigger.create({
        trigger: root,
        start: 'top top',
        end: () => `+=${window.innerHeight * journey.length}`,
        pin: true,
        anticipatePin: 1,
        scrub: window.matchMedia('(pointer: coarse)').matches ? 0.5 : 0.9,
        animation: st,
        invalidateOnRefresh: true,
        onLeave: () => {
          pastEnd = true;
          retire();
        },
        onEnterBack: () => {
          pastEnd = false;
        },
      });
      store.journeyTrigger = trigger;
      setFlag('journeyReady', true);

      gsap.to('[data-cue-dot]', { yPercent: 220, duration: 1.4, ease: 'power2.inOut', repeat: -1 });
      ScrollTrigger.refresh();
    }

    /* skip: finish the opening, then glide to the landing section */
    store.skip = () => {
      if (!store.openingDone) openTl?.progress(1);
      requestAnimationFrame(() => {
        if (!store.journeyTrigger) return; // story already retired
        const end = store.journeyTrigger.end + 2; // just past the end, so onLeave fires and the story retires
        const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
        if (store.lenis) store.lenis.scrollTo(end, { duration: 3.2, easing: ease });
        else window.scrollTo({ top: end, behavior: 'smooth' });
      });
    };

    /* any scroll gesture during the opening fast-forwards it */
    const onEarlyIntent = (e) => {
      if (store.openingDone || !openTl) return;
      if (e.type === 'keydown' && ![' ', 'ArrowDown', 'PageDown', 'Enter'].includes(e.key)) return;
      openTl.timeScale(Math.max(openTl.timeScale(), 4));
    };
    const intentEvents = ['wheel', 'touchmove', 'keydown'];
    intentEvents.forEach((t) => window.addEventListener(t, onEarlyIntent, { passive: true }));

    (async () => {
      try {
        await document.fonts.ready;
      } catch {}
      await imageReady($('[data-intro-frame] img'), 2500);
      if (cancelled) return;
      ctx.add(buildOpening);
    })();

    return () => {
      cancelled = true;
      intentEvents.forEach((t) => window.removeEventListener(t, onEarlyIntent));
      ctx.revert();
      Object.assign(store, { progress: 0, journeyTrigger: null, skip: null });
      setFlag('journeyReady', false);
      setFlag('openingDone', false);
      setFlag('revealed', false);
      setFlag('storyDone', false);
      setFlag('tone', 'dark');
      unlockScroll();
    };
  }, [rootRef]);
}
