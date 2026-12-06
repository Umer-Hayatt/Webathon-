'use client';

import Link from 'next/link';
import { store } from '@/lib/store';

/**
 * A link that smooth-scrolls through Lenis for in-page '#…' targets on the
 * landing page, and is a normal Next.js <Link> for routes.
 */
export default function ScrollLink({ href, onClick, children, ...rest }) {
  if (href.startsWith('#')) {
    const go = (e) => {
      e.preventDefault();
      onClick?.(e);
      const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 0;
      if (store.lenis) store.lenis.scrollTo(href, { offset: -nav, duration: 1.6 });
      else document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
    };
    return (
      <a href={href} onClick={go} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} onClick={onClick} {...rest}>
      {children}
    </Link>
  );
}
