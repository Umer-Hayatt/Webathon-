import { hero } from '@/config/experience';
import StoryImage from '../story/StoryImage';
import ScrollLink from './ScrollLink';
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

/**
 * The Global Smile landing section. It is the last frame of the pinned
 * story (its entrance is choreographed by the story timeline through the
 * data-hero-* attributes) and stays in place once the story is done.
 * With `isStatic` it renders on its own, fully shown, as the top of the
 * main page for visitors who have already seen the intro (StaticHero).
 */
export default function SolutionHero({ isStatic = false }) {
  const last = hero.headline.length - 1;
  return (
    <section className={isStatic ? `${h.hero} ${h.static}` : h.hero} data-hero={isStatic ? undefined : ""} aria-labelledby="hero-title">
      <div className={h.copy}>
        <p className={h.eyebrow} data-hero-eyebrow>
          <span className={h.eyebrowDot} />
          {hero.eyebrow}
        </p>
        <h1 id="hero-title" className={h.title}>
          {hero.headline.map((line, i) => (
            <span key={line} className={h.line} data-hero-line>
              {i === last ? <em>{line}</em> : line}
            </span>
          ))}
        </h1>
        <p className={h.desc} data-hero-reveal>
          {hero.description}
        </p>
        <div className={h.actions} data-hero-reveal>
          <ScrollLink href={hero.primary.href} className={h.primary}>
            <span>{hero.primary.label}</span>
            <Arrow />
          </ScrollLink>
          <ScrollLink href={hero.secondary.href} className={h.secondary}>
            <Steps />
            <span>{hero.secondary.label}</span>
          </ScrollLink>
        </div>
        <ul className={h.assurances} data-hero-reveal>
          {hero.assurances.map((a) => (
            <li key={a}>
              <Check />
              {a}
            </li>
          ))}
        </ul>
      </div>

      <div className={h.visual}>
        <span className={h.ring} data-hero-ring aria-hidden="true" />
        <StoryImage
          image={hero.image}
          sizes="(max-width: 900px) 92vw, 48vw"
          className={h.frame}
          data-hero-frame
        />
        {hero.badges.map((b, i) => (
          <div key={b.title} className={h.badge} data-hero-badge={i} aria-hidden="true">
            <span className={h.badgeIcon}>
              <Check />
            </span>
            <div>
              <small>{b.title}</small>
              <b>{b.value}</b>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
