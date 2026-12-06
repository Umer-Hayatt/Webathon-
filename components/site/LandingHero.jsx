import { hero } from '@/config/experience';
import ScrollLink from './ScrollLink';
import { AuthShowcase } from '@/components/auth/AuthShowcase';
import h from './hero.module.css';

const Arrow = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Steps = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="5" cy="12" r="2.2" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="19" cy="12" r="2.2" stroke="currentColor" strokeWidth="1.5" />
    <path d="M7.5 12h9" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2.4" />
  </svg>
);
const Check = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 12.5l4.2 4.2L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** The top of the home page: headline, actions and the animated illustration. */
export default function LandingHero() {
  const last = hero.headline.length - 1;
  return (
    <section className={h.section} aria-labelledby="hero-title">
      <div className={h.shapes} aria-hidden="true">
        <span className={h.blobTeal} />
        <span className={h.blobGold} />
        <svg className={h.arcs} viewBox="0 0 800 800" fill="none">
          <circle cx="400" cy="400" r="250" />
          <circle cx="400" cy="400" r="330" />
          <circle cx="400" cy="400" r="398" />
        </svg>
      </div>

      <div className={h.hero}>
        <div className={h.copy}>
          <h1 id="hero-title" className={h.title}>
            {hero.headline.map((line, i) => (
              <span key={line} className={h.line}>
                {i === last ? <em>{line}</em> : line}
              </span>
            ))}
          </h1>
          <p className={h.desc}>{hero.description}</p>
          <div className={h.actions}>
            <ScrollLink href={hero.primary.href} className={h.primary}>
              <span>{hero.primary.label}</span>
              <Arrow />
            </ScrollLink>
            <ScrollLink href={hero.secondary.href} className={h.secondary}>
              <Steps />
              <span>{hero.secondary.label}</span>
            </ScrollLink>
          </div>
          <ul className={h.assurances}>
            {hero.assurances.map((a) => (
              <li key={a}>
                <Check />
                {a}
              </li>
            ))}
          </ul>
        </div>

        <div className={h.visual}>
          <span className={h.ring} aria-hidden="true" />
          <AuthShowcase art="journey" className={h.frame} />
        </div>
      </div>
    </section>
  );
}
