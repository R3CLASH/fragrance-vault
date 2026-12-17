'use client';

import { useEffect, useRef } from 'react';
import { smoke } from '@/lib/smoke';

/**
 * Page opener in the home hero's world: gold smoke with the vault rings turning on the right, the copy on the left
 * rising word by word, and an optional panel (`aside`) standing in front of the rings. `compact` keeps it short where
 * the page's own content (the shop's boxes) should stay close to the top.
 */
export default function PageHero({ title, highlight, lead, aside, compact, children }: { title: string; highlight: string; lead: string; aside?: React.ReactNode; compact?: boolean; children?: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current, c = cv.current; if (!el || !c) return;
    const wide = window.innerWidth >= 900;
    const S = smoke(c, window.matchMedia('(prefers-reduced-motion: reduce)').matches, wide ? { rings: [0.74, 0.55], hush: [0.3, 0.55] } : { rings: [0.5, 0.82], hush: [0.5, 0.4] });
    if (!S) { el.classList.add('no-gl'); return; }
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); S.mx = (e.clientX - r.left) / r.width; S.my = (e.clientY - r.top) / r.height; };
    const io = new IntersectionObserver(([e]) => { S.seen = e.isIntersecting; });
    io.observe(el);
    el.addEventListener('pointermove', move);
    return () => { S.on = false; cancelAnimationFrame(S.raf); io.disconnect(); el.removeEventListener('pointermove', move); };
  }, []);

  const words = `${title} ${highlight}`.split(' ').filter(Boolean);
  const gold = highlight.split(' ').filter(Boolean).length;

  return (
    <section className={`phero${aside ? ' has-aside' : ''}${compact ? ' compact' : ''}`} ref={root}>
      <canvas className="fill hv-cv" ref={cv} aria-hidden="true" />
      <div className="wrap phero-in">
        <div className="phero-copy">
          <h1 className="hv-title" aria-label={words.join(' ')}>
            {words.map((w, i) => (
              <span className="hv-w" key={i} aria-hidden="true">
                <span className={i >= words.length - gold ? 'gold-text' : undefined} style={{ '--i': i } as React.CSSProperties}>{w}</span>
              </span>
            ))}
          </h1>
          <p className="lead hv-lead">{lead}</p>
          {children ? <div className="hv-cta phero-cta">{children}</div> : null}
        </div>
        {aside ? <div className="phero-aside">{aside}</div> : null}
      </div>
    </section>
  );
}
