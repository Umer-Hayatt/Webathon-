import { opening, story } from '@/config/experience';
import Highlight from '../Highlight';
import StoryImage from '../StoryImage';
import s from '../story.module.css';

/** Scene 1 — the opening statement over an elegant clinic. */
export default function IntroScene() {
  const { intro } = story;
  return (
    <div className={`${s.layer} ${s.dark}`} data-scene="intro">
      <StoryImage image={intro.image} preload className={s.full} data-intro-frame />
      <div className={s.scrimLeft} data-intro-scrim />
      <div className={s.introCopy}>
        <p className={s.eyebrow} data-intro-eyebrow>
          <span className={s.eyebrowRule} data-rule />
          {intro.eyebrow}
        </p>
        <h2 className={s.introText} data-intro-text>
          <Highlight text={intro.text} highlight={intro.highlight} />
        </h2>
      </div>
      <div className={s.cue} data-cue aria-hidden="true">
        <span>{opening.scrollCue}</span>
        <span className={s.cueTrack}>
          <i data-cue-dot />
        </span>
      </div>
    </div>
  );
}
