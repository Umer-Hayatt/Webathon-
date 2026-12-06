import { story } from '@/config/experience';
import Highlight from '../Highlight';
import StoryImage from '../StoryImage';
import s from '../story.module.css';

/**
 * Scene 4 — opens out of the last problem card: a consultation, and a
 * journey whose next steps are all question marks.
 */
export default function NextStepsScene() {
  const { nextSteps } = story;
  return (
    <div className={`${s.layer} ${s.dark}`} data-scene="next">
      <div className={s.fill} data-next-clip>
        <StoryImage image={nextSteps.image} className={s.full} data-next-frame />
        <div className={s.scrimLeft} data-next-scrim />
        <div className={s.nextCopy}>
          <h2 className={s.nextText} data-next-text>
            <Highlight text={nextSteps.text} highlight={nextSteps.highlight} />
          </h2>
        </div>
        <div className={s.steps}>
          <span className={s.stepsLine} data-steps-line aria-hidden="true" />
          <ol className={s.stepList} aria-label="A treatment journey with unknown steps">
            {nextSteps.steps.map((step, i) => (
              <li key={step} className={s.step} data-step={i}>
                <i className={s.stepDot} aria-hidden="true">
                  ?
                </i>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
