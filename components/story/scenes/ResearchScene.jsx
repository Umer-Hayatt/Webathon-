import { story } from '@/config/experience';
import Highlight from '../Highlight';
import StoryImage from '../StoryImage';
import s from '../story.module.css';

/** Scene 2 — a patient researching clinics abroad and comparing prices. */
export default function ResearchScene() {
  const { research } = story;
  return (
    <div className={s.layer} data-scene="research">
      <div className={s.paper} data-research-panel>
        <div className={s.researchGrid}>
          <div className={s.researchCopy}>
            <p className={s.eyebrow} data-research-eyebrow>
              <span className={s.eyebrowRule} data-rule />
              {research.eyebrow}
            </p>
            <h2 className={s.researchText} data-research-text>
              <Highlight text={research.text} highlight={research.highlight} />
            </h2>
          </div>
          <div className={s.researchVisual}>
            <StoryImage
              image={research.image}
              sizes="(max-width: 900px) 92vw, 46vw"
              className={s.rounded}
              data-research-frame
            />
            {research.quotes.map((q, i) => (
              <div key={q.clinic} className={s.quote} data-quote={i} aria-hidden="true">
                <span>{q.clinic}</span>
                <b>{q.price}</b>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
