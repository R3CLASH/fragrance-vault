'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import type { Home, Product } from '@/lib/strapi';
import { particleCloud } from '@/lib/engines';
import { onFrame, type Frame } from '@/lib/scroll';
import { drawerSwing } from './Motion';
import HeroVault from './HeroVault';
import { Houses, Ranges, type House, type Range } from './HomeSections';
import ProductCard from './ProductCard';

const cl = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

export default function HomeExperience({ home, boxes, ranges, houses }: { home: Home; boxes: Product[]; ranges: Range[]; houses: House[] }) {
  const root = useRef<HTMLDivElement>(null);
  const words = home.marqueeWords;
  const marquee = (words ? words.split(',') : boxes.map((b) => b.brand?.name || b.name)).map((w) => w.trim()).filter(Boolean);

  useEffect(() => {
    const el = root.current; if (!el) return;
    const $ = <T extends HTMLElement = HTMLElement>(s: string) => el.querySelector<T>(s) as T;
    const $$ = (s: string) => Array.from(el.querySelectorAll<HTMLElement>(s));
    const combo = $('[data-pin=combo]'), comboS = $('[data-stick=combo]'), scene = $('[data-scene]'), dial = $('[data-dial]');
    const cta = $('[data-cta]'), sh = $('[data-sh]'), mq = $('[data-mq]');
    const B = particleCloud($<HTMLCanvasElement>('#comboCv'), 'dust', window.innerWidth < 700 ? 900 : 1300);
    const shapes = ['dust', 'wheel', 'bottle'];
    const bars = $$('.bars i'), shs = Array.from(sh.children) as HTMLElement[];
    let H = 0, W = 0, step = -1, idle = 0;
    // measurements taken in the read phase, used in the write phase
    let cr = { top: 0, height: 1 }, ctaTop = 0;

    const read = () => {
      const c = combo.getBoundingClientRect();
      cr = { top: c.top, height: c.height };
      ctaTop = cta.getBoundingClientRect().top;
    };

    const write = (f: Frame) => {
      // keep the pinned lengths stable while a phone's address bar slides in and out
      if (!H || f.vw !== W || Math.abs(f.vh - H) > 120) {
        H = f.vh; W = f.vw; idle = 0;
        combo.style.height = H * 3 + 'px'; comboS.style.height = H + 'px';
        return; // measure again next frame with the new heights
      }
      // nothing moved and the marquee skew has settled: skip the frame
      if (f.dy === 0 && Math.abs(f.v) < 0.05) { if (++idle > 2) return; } else idle = 0;

      mq.style.transform = `translate3d(${-f.y * 0.12}px, 0, 0) skewX(${Math.max(-24, Math.min(24, f.v * -0.5))}deg)`;

      const pc = cl(-cr.top / Math.max(1, cr.height - H)), en = cl(1 - cr.top / H);
      scene.style.opacity = String(en); scene.style.transform = en >= 1 ? '' : `perspective(1200px) rotateX(${(1 - en) * 55}deg) scale(${0.7 + 0.3 * en})`;
      dial.style.transform = `rotate(${-(pc - 1 / 6) * 360}deg)`;
      const s = pc < 1 / 3 ? 0 : pc < 2 / 3 ? 1 : 2;
      if (s !== step) {
        step = s; B.to(shapes[s]);
        $('#stepLabel').textContent = home.steps[s]?.label || '';
        $('#stepBody').textContent = home.steps[s]?.body || '';
        bars.forEach((b, i) => b.classList.toggle('on', i <= s));
      }
      if (f.dy) B.ry += f.dy * 0.004;

      const pt = cl((H * 0.92 - ctaTop) / (H * 0.6));
      sh.style.opacity = pt >= 1 ? '0' : '1';
      shs.forEach((c, i) => (c.style.transform = `rotateY(${cl(pt * 1.7 - i * 0.09) * 90}deg)`));
    };
    const offFrame = onFrame(write, read);
    const offDrawers = drawerSwing(() => $$('[data-dr]'));
    return () => { offFrame(); offDrawers(); B.stop(); };
  }, [home.steps]);

  return (
    <div ref={root} className="home">
      <HeroVault home={home} />

      <section className="iris" id="boxes">
        <div className="wrap section">
          <div className="sec-head">
            <div><span className="eyebrow">{home.boxesEyebrow}</span><h2>{home.boxesTitle}</h2></div>
            <Link className="more" href="/shop">View all boxes</Link>
          </div>
          <div className="cards">
            {boxes.map((p, i) => <div className="drawer" data-dr key={p.id}><div><ProductCard p={p} i={i} /></div></div>)}
          </div>
        </div>
        <div className="marquee" aria-hidden="true">
          <div data-mq>{[0, 1, 2, 3].flatMap((k) => marquee.map((w, i) => <span key={`${k}-${i}`}>{w}</span>))}</div>
        </div>
      </section>

      <Ranges ranges={ranges} />

      <section className="combo" data-pin="combo">
        <div className="combo-stick" data-stick="combo">
          <div className="wrap combo-scene" data-scene>
            <div className="dial-wrap" aria-hidden="true">
              <div className="dial" data-dial><b /><b /><b /></div>
              <div className="dial-pointer" />
              <canvas id="comboCv" />
            </div>
            <div className="combo-text">
              <span className="eyebrow">{home.comboEyebrow}</span>
              <h2>{home.comboTitle}</h2>
              <div className="combo-step" aria-live="polite">
                <span id="stepLabel">{home.steps[0]?.label}</span>
                <p className="lead" id="stepBody">{home.steps[0]?.body}</p>
              </div>
              <div className="bars" aria-hidden="true"><i className="on" /><i /><i /></div>
            </div>
          </div>
        </div>
      </section>

      <Houses houses={houses} />

      <section className="cta" data-cta>
        <div className="wrap cta-in">
          <div className="spinner" aria-hidden="true" />
          <h2>{home.ctaTitle}</h2>
          <p className="lead">{home.ctaText}</p>
          <Link className="btn btn-gold" href="/shop">{home.ctaLabel}</Link>
        </div>
        <div className="shutters" data-sh aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <i key={i} />)}</div>
      </section>
    </div>
  );
}
