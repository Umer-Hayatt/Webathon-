import { story } from '@/config/experience';
import Highlight from '../Highlight';
import s from '../story.module.css';

/** The final problem statement — read word by word as you scroll. */
export default function StatementScene() {
  const { statement } = story;
  return (
    <div className={`${s.layer} ${s.dark}`} data-scene="statement">
      <div className={s.statementVeil} data-statement-veil />
      <div className={s.statementInner} data-statement-inner>
        <span className={s.statementMark} data-statement-mark aria-hidden="true" />
        <h2 className={s.statementText} data-statement-text>
          <Highlight text={statement.text} highlight={statement.highlight} />
        </h2>
      </div>
    </div>
  );
}
