'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { nav } from '@/config/experience';
import { store } from '@/lib/store';
import { useFlag } from '@/lib/useFlag';
import Logo from './Logo';
import ScrollLink from './ScrollLink';
import n from './navbar.module.css';

const ease = [0.22, 1, 0.36, 1];

/**
 * Fixed navbar of the home page. It sits over the hero, then gets a solid
 * ivory bar once the page scrolls past it.
 *
 * `dashboard` ({ href }) is passed when someone is logged in: the CTA then
 * goes to their dashboard instead of log in / sign up.
 */
export default function Navbar({ dashboard = null }) {
  const solid = useFlag('pastHero');
  const [open, setOpen] = useState(false);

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
      data-tone="light"
      data-solid={solid && !open}
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.15, ease }}
    >
      <a href="#top" className={n.brand} onClick={toTop} aria-label="Global Smile, back to the top">
        <Logo />
      </a>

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
