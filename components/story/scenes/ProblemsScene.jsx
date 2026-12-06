import { story } from '@/config/experience';
import Highlight from '../Highlight';
import StoryImage from '../StoryImage';
import s from '../story.module.css';

/** Scene 3 — the problems, one card each (works with any number of items). */
export default function ProblemsScene() {
  const { problems } = story;
  return (
    <div className={`${s.layer} ${s.paperBg}`} data-scene="problems">
      <ol className={s.problemList} style={{ '--count': problems.items.length }}>
        {problems.items.map((item, i) => (
          <li key={item.text} className={s.problem} data-problem={i}>
            <StoryImage
              image={item.image}
              sizes="(max-width: 900px) 34vw, 30vw"
              quality={75}
              className={s.problemFrame}
              data-problem-frame
            />
            <div className={s.problemBody} data-problem-body>
              <div className={s.problemMeta}>
                <span data-problem-index>{String(i + 1).padStart(2, '0')}</span>
                <span className={s.problemRule} data-problem-rule />
              </div>
              <h3 className={s.problemText} data-problem-text>
                <Highlight text={item.text} highlight={item.highlight} />
              </h3>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
