'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { store, setFlag } from '@/lib/store';
import LandingHero from './site/LandingHero';
import Navbar from './site/Navbar';
import ScrollRail from './ui/ScrollRail';
import FilmGrain from './FilmGrain';

/**
 * The home page shell: smooth scrolling (Lenis), the landing navbar, the
 * hero, then the page sections (`children`, server components rendered by
 * app/page.js), and the custom scroll rail. Other routes don't mount any of
 * this, so they keep normal scrolling and the native scrollbar.
 *
 * `dashboard` ({ href }) is set when someone is signed in.
 */
export default function LandingExperience({ dashboard = null, children }) {
  useEffect(() => {
    const html = document.documentElement;
    html.classList.add('has-story');

    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9, syncTouch: false });
    store.lenis = lenis;
    setFlag('ready', true);

    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // solid navbar once the sections below the hero reach it
    const st = ScrollTrigger.create({
      trigger: '#landing-sections',
      start: () => `top top+=${document.querySelector('header')?.offsetHeight || 84}`,
      end: 'max',
      invalidateOnRefresh: true,
      onToggle: (self) => setFlag('pastHero', self.isActive),
    });

    return () => {
      st.kill();
      setFlag('pastHero', false);
      setFlag('ready', false);
      gsap.ticker.remove(raf);
      lenis.destroy();
      store.lenis = null;
      html.classList.remove('has-story');
    };
  }, []);

  return (
    <>
      <Navbar dashboard={dashboard} />
      <div id="top" />
      <LandingHero />
      <div id="landing-sections" className="relative z-10">
        {children}
      </div>
      <ScrollRail />
      <FilmGrain />
    </>
  );
}
