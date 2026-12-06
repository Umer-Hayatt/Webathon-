'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { nav } from '@/config/experience';
import { store } from '@/lib/store';
import { useFlag } from '@/lib/useFlag';
import Logo from './Logo';
import ScrollLink from './ScrollLink';
import n from './navbar.module.css';

const ease = [0.22, 1, 0.36, 1];

/**
 * Fixed navbar of the landing page. During the story it shows only the logo
 * and "Skip intro"; once the landing section is reached the full menu
 * animates in. Its colour follows the tone of whatever is behind it, and it
 * gets a solid ivory bar once the page scrolls past the story.
 *
 * `dashboard` ({ href }) is passed when someone is logged in: the CTA then
 * goes to their dashboard instead of log in / sign up.
 */
export default function Navbar({ dashboard = null }) {
  const revealed = useFlag('revealed');
  const tone = useFlag('tone', 'dark');
  const solid = useFlag('pastStory');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!revealed) setOpen(false);
  }, [revealed]);

  const toTop = (e) => {
    e.preventDefault();
    setOpen(false);
    store.lenis ? store.lenis.scrollTo(0, { duration: 2.2 }) : window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cta = dashboard ? { label: nav.dashboardCta.label, href: dashboard.href } : nav.cta;
  const links = nav.links;
  const close = () => setOpen(false);

  return (
    <motion.header
      className={n.nav}
      data-tone={open || solid ? 'light' : tone}
      data-solid={solid && !open}
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, delay: 0.9, ease }}
    >
      <a href="#top" className={n.brand} onClick={toTop} aria-label="Global Smile, back to the start">
        <Logo />
      </a>

      <AnimatePresence mode="wait" initial={false}>
        {revealed ? (
          <motion.div
            key="menu"
            className={n.right}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.5, ease }}
          >
            <nav aria-label="Main" className={n.links}>
              {links.map((l, i) => (
                <motion.span
                  key={l.href}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.05 * i, ease }}
                >
                  <ScrollLink href={l.href}>{l.label}</ScrollLink>
                </motion.span>
              ))}
            </nav>
            {!dashboard && (
              <ScrollLink href={nav.login.href} className={n.login}>
                {nav.login.label}
              </ScrollLink>
            )}
            <ScrollLink href={cta.href} className={n.cta}>
              {cta.label}
            </ScrollLink>
            <button
              type="button"
              className={n.burger}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
              data-open={open}
            >
              <span />
              <span />
            </button>
          </motion.div>
        ) : (
          <motion.button
            key="skip"
            type="button"
            className={n.skip}
            onClick={() => store.skip?.()}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease }}
          >
            {nav.skip}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 5v14M6 13l6 6 6-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            className={n.sheet}
            initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: 0.6, ease }}
          >
            <nav aria-label="Mobile">
              {[...links, ...(dashboard ? [] : [nav.login])].map((l, i) => (
                <motion.span
                  key={l.href}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.15 + i * 0.05, ease }}
                >
                  <ScrollLink href={l.href} onClick={close}>
                    {l.label}
                  </ScrollLink>
                </motion.span>
              ))}
            </nav>
            <ScrollLink href={cta.href} className={n.sheetCta} onClick={close}>
              {cta.label}
            </ScrollLink>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
