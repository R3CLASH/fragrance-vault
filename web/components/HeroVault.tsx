'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import type { Home } from '@/lib/strapi';
import { smoke } from '@/lib/smoke';

/** Home opener: the headline over liquid gold smoke and the rings of a vault door. One screen, then the boxes. */
export default function HeroVault({ home }: { home: Home }) {
  const root = useRef<HTMLElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current, c = cv.current; if (!el || !c) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const S = smoke(c, still, { rings: [0.5, 0.5], hush: [0.5, 0.5] });
    if (!S) { el.classList.add('no-gl'); return; }
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); S.mx = (e.clientX - r.left) / r.width; S.my = (e.clientY - r.top) / r.height; };
    const io = new IntersectionObserver(([e]) => { S.seen = e.isIntersecting; });
    io.observe(el);
    el.addEventListener('pointermove', move);
    return () => { S.on = false; cancelAnimationFrame(S.raf); io.disconnect(); el.removeEventListener('pointermove', move); };
  }, []);

  const words = `${home.heroTitle} ${home.heroHighlight}`.split(' ').filter(Boolean);
  const gold = home.heroHighlight.split(' ').filter(Boolean).length;

  return (
    <section className="hv" ref={root}>
      <canvas className="fill hv-cv" ref={cv} aria-hidden="true" />
      <div className="hv-in">
        <h1 className="hv-title" aria-label={words.join(' ')}>
          {words.map((w, i) => (
            <span className="hv-w" key={i} aria-hidden="true">
              <span className={i >= words.length - gold ? 'gold-text' : undefined} style={{ '--i': i } as React.CSSProperties}>{w}</span>
            </span>
          ))}
        </h1>
        <p className="lead hv-lead">Authentic designer and Middle Eastern perfumes, shipped insured across Sri Lanka.</p>
        <div className="hv-cta">
          <Link className="btn btn-gold" href="/shop?category=for-him">Shop for men</Link>
          <Link className="btn" href="/shop?category=for-her">Shop for women</Link>
        </div>
      </div>
      <a className="hv-cue" href="#boxes"><span>Inside the vault</span><i aria-hidden="true" /></a>
    </section>
  );
}
