import { story } from '@/config/experience';
import { LogoMark } from '@/components/site/Logo';
import SolutionHero from '@/components/site/SolutionHero';
import Highlight from '../Highlight';
import s from '../story.module.css';

/**
 * The turn from uncertainty to clarity: warm light opens from the centre,
 * Global Smile is introduced, then the landing section assembles.
 */
export default function SolutionScene() {
  const { solution } = story;
  return (
    <div className={s.layer} data-scene="solution">
      <div className={`${s.fill} ${s.solutionBg}`} data-solution-clip>
        <div className={s.shapes} aria-hidden="true">
          <span className={s.blobTeal} data-shape />
          <span className={s.blobGold} data-shape />
          <svg className={s.arcs} viewBox="0 0 800 800" fill="none" data-arcs>
            <circle cx="400" cy="400" r="250" />
            <circle cx="400" cy="400" r="330" />
            <circle cx="400" cy="400" r="398" />
          </svg>
        </div>

        <div className={s.solutionIntro} data-solution-intro>
          <LogoMark size={64} className={s.solutionMark} data-solution-mark />
          <p className={s.kicker} data-solution-kicker>
            {solution.kicker}
          </p>
          <h2 className={s.solutionLine} data-solution-line>
            <Highlight text={solution.line} highlight={solution.highlight} />
          </h2>
        </div>

        <SolutionHero />
      </div>
    </div>
  );
}
