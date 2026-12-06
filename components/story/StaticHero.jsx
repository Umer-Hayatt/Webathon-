import SolutionHero from '@/components/site/SolutionHero';
import s from './story.module.css';

/**
 * The story's final frame on its own: the Global Smile hero on its warm
 * background. Shown instead of <CinematicStory/> to visitors who have
 * already seen the intro this session, and to signed-in users.
 */
export default function StaticHero() {
  return (
    <section className={`relative overflow-hidden ${s.solutionBg}`}>
      <div className={s.shapes} aria-hidden="true">
        <span className={s.blobTeal} />
        <span className={s.blobGold} />
        <svg className={s.arcs} viewBox="0 0 800 800" fill="none">
          <circle cx="400" cy="400" r="250" />
          <circle cx="400" cy="400" r="330" />
          <circle cx="400" cy="400" r="398" />
        </svg>
      </div>
      <SolutionHero isStatic />
    </section>
  );
}
