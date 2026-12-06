'use client';

import { useRef } from 'react';
import IntroScene from './scenes/IntroScene';
import ResearchScene from './scenes/ResearchScene';
import ProblemsScene from './scenes/ProblemsScene';
import NextStepsScene from './scenes/NextStepsScene';
import StatementScene from './scenes/StatementScene';
import SolutionScene from './scenes/SolutionScene';
import { useStoryTimeline } from './useStoryTimeline';
import s from './story.module.css';

/**
 * The pinned, scroll-driven problem → solution story.
 * Markup lives in ./scenes, choreography in ./useStoryTimeline + ./timeline.
 */
export default function CinematicStory() {
  const root = useRef(null);
  useStoryTimeline(root);

  // The outer div stays put: GSAP moves the pinned <section> into a pin-spacer,
  // so React must only ever remove this wrapper, never the section itself.
  return (
    <div>
      <section ref={root} className={s.story} aria-label="Why Global Smile exists">
        <div className={s.stage}>
          <IntroScene />
          <ResearchScene />
          <ProblemsScene />
          <NextStepsScene />
          <StatementScene />
          <SolutionScene />
        </div>
      </section>
    </div>
  );
}
