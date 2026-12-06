'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from '@/lib/gsap';
import { store } from '@/lib/store';
import { useFlag } from '@/lib/useFlag';
import s from './scrollRail.module.css';

/**
 * Custom scrollbar: a slim progress rail on the right. Native scrolling
 * (Lenis + ScrollTrigger) stays in charge — the rail only reads the scroll
 * position; dragging, clicking and the keyboard simply ask Lenis to scroll.
 */
export default function ScrollRail() {
  const ready = useFlag('ready');
  const tone = 'light'; // the home page is light throughout
  const track = useRef(null);
  const fill = useRef(null);
  const thumb = useRef(null);
  const readout = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [moving, setMoving] = useState(false);

  /* follow the scroll position */
  useEffect(() => {
    const lenis = store.lenis;
    if (!lenis) return;
    const setFill = gsap.quickTo(fill.current, 'scaleY', { duration: 0.45, ease: 'power3.out' });
    const setThumb = gsap.quickTo(thumb.current, 'y', { duration: 0.45, ease: 'power3.out' });
    let idle;
    let lastPct = -1;
    const update = () => {
      const h = track.current?.clientHeight || 0;
      const p = lenis.limit ? Math.min(1, Math.max(0, lenis.scroll / lenis.limit)) : 0;
      setFill(p);
      setThumb(p * h);
      const pct = Math.round(p * 100);
      if (pct !== lastPct) {
        lastPct = pct;
        readout.current.textContent = `${pct}%`;
        track.current.setAttribute('aria-valuenow', pct);
      }
      setMoving(true);
      clearTimeout(idle);
      idle = setTimeout(() => setMoving(false), 1000);
    };
    const off = lenis.on('scroll', update);
    window.addEventListener('resize', update);
    update();
    return () => {
      off?.();
      clearTimeout(idle);
      window.removeEventListener('resize', update);
    };
  }, [ready]);

  const scrollToY = (clientY, smooth) => {
    const lenis = store.lenis;
    if (!lenis) return;
    const r = track.current.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (clientY - r.top) / r.height));
    lenis.scrollTo(f * lenis.limit, smooth ? { duration: 1.4 } : { lerp: 0.2 });
  };
  const onPointerDown = (e) => {
    if (!ready) return;
    e.preventDefault();
    track.current.setPointerCapture(e.pointerId);
    setDragging(true);
    scrollToY(e.clientY, true);
  };
  const onPointerMove = (e) => dragging && scrollToY(e.clientY, false);
  const onPointerUp = (e) => {
    setDragging(false);
    track.current.releasePointerCapture?.(e.pointerId);
  };
  const onKeyDown = (e) => {
    const lenis = store.lenis;
    if (!lenis) return;
    const step = { ArrowDown: 0.05, ArrowUp: -0.05, PageDown: 0.2, PageUp: -0.2 }[e.key];
    if (e.key === 'Home') lenis.scrollTo(0, { duration: 1.6 });
    else if (e.key === 'End') lenis.scrollTo(lenis.limit, { duration: 1.6 });
    else if (step) lenis.scrollTo(lenis.scroll + step * lenis.limit, { duration: 0.8 });
    else return;
    e.preventDefault();
  };

  return (
    <div className={s.rail} data-ready={ready} data-dragging={dragging} data-moving={moving} data-tone={tone}>
      <div
        ref={track}
        className={s.track}
        role="scrollbar"
        tabIndex={ready ? 0 : -1}
        aria-label="Story progress"
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
      >
        <span className={s.line} />
        <span ref={fill} className={s.fill} />
        <span ref={thumb} className={s.thumb}>
          <i className={s.thumbCore} />
          <b ref={readout} className={s.readout}>
            0%
          </b>
        </span>
      </div>
    </div>
  );
}
