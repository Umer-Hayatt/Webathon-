'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { store, setFlag } from '@/lib/store';
import { useFlag } from '@/lib/useFlag';
import CinematicStory from './story/CinematicStory';
import Navbar from './site/Navbar';
import ScrollRail from './ui/ScrollRail';
import FilmGrain from './FilmGrain';

/**
 * The landing page only: smooth scrolling, the pinned problem → solution
 * story (ending on the Global Smile hero) and the custom scrollbar.
 * `children` are the page sections that follow the story; they are server
 * components rendered by app/page.js. Other routes don't mount any of this,
 * so they keep normal scrolling and the native scrollbar.
 */
export default function LandingExperience({ dashboard = null, children }) {
  const journeyReady = useFlag('journeyReady');
  const storyDone = useFlag('storyDone');

  useEffect(() => {
    const html = document.documentElement;
    html.classList.add('has-story');
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9, syncTouch: false });
    store.lenis = lenis;
    if (!store.openingDone) lenis.stop();

    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      store.lenis = null;
      html.classList.remove('has-story');
      if ('scrollRestoration' in history) history.scrollRestoration = 'auto';
    };
  }, []);

  // Solid navbar once the sections after the story reach it. Created after the
  // story's pin exists, so its start accounts for the pin spacing.
  useEffect(() => {
    if (!journeyReady) return;
    const st = ScrollTrigger.create({
      trigger: '#landing-sections',
      start: () => `top top+=${document.querySelector('header')?.offsetHeight || 84}`,
      end: 'max',
      invalidateOnRefresh: true,
      onToggle: (self) => setFlag('pastStory', self.isActive),
    });
    return () => {
      st.kill();
      setFlag('pastStory', false);
    };
  }, [journeyReady]);

  return (
    <>
      <Navbar dashboard={dashboard} />
      <div id="top" />
      <CinematicStory />
      <div id="landing-sections" className="relative z-10">
        {children}
      </div>
      {/* the intro has no scrollbar; it appears once the story hands over to the main page */}
      {storyDone && <ScrollRail />}
      <FilmGrain />
    </>
  );
}
